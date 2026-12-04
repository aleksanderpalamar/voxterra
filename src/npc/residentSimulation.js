import { distanceToSettlement as distanceTo, settlementsAround } from '../society/settlementsAround.js';
import { Presence, ResidentAgent } from './residentAgent.js';
import { crowdPushes } from './crowding.js';
import { planRoute } from './routes.js';
import { placeCandidates, placePoint } from './places.js';
import { STRAIGHT_ROUTES, firstReachable } from './navigation/passage.js';
import { Routine, activityAt } from './schedule.js';
import { BedPlanner } from './bedPlanner.js';

export const DETAIL_RADIUS = 72;
export const RELEASE_RADIUS = 96;
export const MAX_ACTIVE_RESIDENTS = 40;
export const THINK_INTERVAL = 1;

export function whereabouts(plan, npc, hour) {
  const { activity, place } = activityAt(npc, hour);
  return Object.freeze({ activity, place, point: placePoint(plan, npc, place, hour) });
}

export class ResidentSimulation {
  constructor({ builder, collider, groundAt, isLoaded, isBedUsable = () => false, navigator = STRAIGHT_ROUTES }) {
    this.builder = builder;
    this.navigator = navigator;
    this.collider = collider;
    this.groundAt = groundAt;
    this.isLoaded = isLoaded;
    this.beds = new BedPlanner(isBedUsable);
    this.obstacles = [];
    this.agents = new Map();
    this.sinceThink = THINK_INTERVAL;
    this.listeners = { added: [], removed: [] };
  }

  onAgentAdded(listener) {
    this.listeners.added.push(listener);
  }

  onAgentRemoved(listener) {
    this.listeners.removed.push(listener);
  }

  get active() {
    return [...this.agents.values()];
  }

  update(dt, position, hour, obstacles = []) {
    this.obstacles = obstacles;
    this.sinceThink += dt;
    if (this.sinceThink >= THINK_INTERVAL) {
      this.sinceThink = 0;
      this.refresh(position, hour);
    }
    const neighbours = [...this.active.filter((agent) => agent.presence === Presence.VISIBLE), ...obstacles];
    this.agents.forEach((agent) => {
      if (this.isLoaded(agent.position.x, agent.position.z)) agent.step(dt, this.collider, this.groundAt, neighbours);
    });
    this.keepApart(obstacles);
  }

  keepApart(obstacles) {
    const movers = this.active.filter((agent) => agent.presence === Presence.VISIBLE && this.isLoaded(agent.position.x, agent.position.z));
    crowdPushes(movers, obstacles).forEach((push, index) => movers[index].shove(push, this.collider));
  }

  refresh(position, hour) {
    const nearby = settlementsAround(this.builder.atlas, position);
    this.release(nearby, position);
    nearby.filter((settlement) => distanceTo(settlement, position) <= DETAIL_RADIUS)
      .forEach((settlement) => this.populate(settlement, hour));
    this.agents.forEach((agent) => this.think(agent, hour));
  }

  release(nearby, position) {
    const kept = new Set(nearby.filter((settlement) => distanceTo(settlement, position) <= RELEASE_RADIUS).map((s) => s.id));
    this.agents.forEach((agent, id) => {
      if (kept.has(agent.settlementId)) return;
      this.agents.delete(id);
      this.listeners.removed.forEach((listener) => listener(agent));
    });
  }

  populate(settlement, hour) {
    const plan = this.builder.plan(settlement);
    const residents = this.builder.atlas.residents(settlement);
    this.beds.register(plan, residents);
    for (const npc of residents) {
      if (this.agents.size >= MAX_ACTIVE_RESIDENTS) return;
      if (this.agents.has(npc.id)) continue;
      this.spawn(plan, npc, hour);
    }
  }

  spawn(plan, npc, hour) {
    const { activity, point } = whereabouts(plan, npc, hour);
    if (!this.isLoaded(point.x, point.z)) return;
    const y = point.y ?? this.groundAt(point.x, point.z);
    if (y === null) return;
    const agent = new ResidentAgent(npc, plan, { x: point.x, y, z: point.z }, this.navigator);
    this.settleAt(agent, activity, point);
    this.agents.set(npc.id, agent);
    this.listeners.added.forEach((listener) => listener(agent));
  }

  relocate(hour) {
    this.agents.forEach((agent) => {
      const { activity, point } = whereabouts(agent.plan, agent.npc, hour);
      agent.getUp(this.groundAt);
      agent.placeAt(point, this.groundAt);
      this.settleAt(agent, activity, point);
    });
  }

  settleAt(agent, activity, point) {
    const sleep = this.sleepingPlace(agent, activity);
    if (sleep === null) {
      agent.assign(activity, point, []);
      return;
    }
    agent.assign(activity, sleep.bedside, [], sleep.bed);
    agent.lieIn(sleep.bed);
  }

  sleepingPlace(agent, activity) {
    if (activity !== Routine.SLEEP) return null;
    return this.beds.bedFor(agent.settlementId, agent.id, this.obstacles);
  }

  think(agent, hour) {
    const next = whereabouts(agent.plan, agent.npc, hour);
    const sleep = this.sleepingPlace(agent, next.activity);
    if (agent.bed !== null && agent.bed === sleep?.bed) return;
    agent.getUp(this.groundAt);
    if (sleep !== null) {
      this.headToBed(agent, sleep);
      return;
    }
    const sameGoal = agent.intent !== null && agent.intent.x === next.point.x && agent.intent.z === next.point.z;
    if (sameGoal && agent.activity === next.activity && agent.bedToLieIn === null) return;
    this.dispatch(agent, next.activity, placeCandidates(agent.plan, agent.npc, next.place, hour));
  }

  headToBed(agent, { bed, bedside }) {
    if (agent.bedToLieIn === bed) return;
    this.dispatch(agent, Routine.SLEEP, [bedside], bed);
  }

  dispatch(agent, activity, candidates, bed = null) {
    const [intent] = candidates;
    const choice = firstReachable(candidates, (target) => this.navigator.refine(agent.position, this.plannedRoute(agent, target)));
    if (choice !== null) {
      agent.assign(activity, choice.target, choice.route, bed, intent);
      return;
    }
    agent.assign(activity, intent, [], bed, intent);
    agent.waitToRetry(this.plannedRoute(agent, intent));
  }

  plannedRoute(agent, target) {
    return planRoute(agent.plan, agent.position, target);
  }
}
