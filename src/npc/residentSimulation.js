import { neighbourRegions, regionOf } from '../society/regions.js';
import { Presence, ResidentAgent } from './residentAgent.js';
import { crowdPushes } from './crowding.js';
import { planRoute } from './routes.js';
import { placePoint } from './places.js';
import { activityAt } from './schedule.js';

export const DETAIL_RADIUS = 72;
export const RELEASE_RADIUS = 96;
export const MAX_ACTIVE_RESIDENTS = 40;
export const THINK_INTERVAL = 1;

function distanceTo(settlement, position) {
  return Math.hypot(settlement.position.x - position.x, settlement.position.z - position.z);
}

export function whereabouts(plan, npc, hour) {
  const { activity, place } = activityAt(npc, hour);
  return Object.freeze({ activity, place, point: placePoint(plan, npc, place, hour) });
}

export class ResidentSimulation {
  constructor({ builder, collider, groundAt, isLoaded }) {
    this.builder = builder;
    this.collider = collider;
    this.groundAt = groundAt;
    this.isLoaded = isLoaded;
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
    this.sinceThink += dt;
    if (this.sinceThink >= THINK_INTERVAL) {
      this.sinceThink = 0;
      this.refresh(position, hour);
    }
    this.agents.forEach((agent) => {
      if (this.isLoaded(agent.position.x, agent.position.z)) agent.step(dt, this.collider, this.groundAt);
    });
    this.keepApart(obstacles);
  }

  keepApart(obstacles) {
    const movers = this.active.filter((agent) => agent.presence === Presence.VISIBLE && this.isLoaded(agent.position.x, agent.position.z));
    crowdPushes(movers, obstacles).forEach((push, index) => movers[index].shove(push, this.collider));
  }

  nearbySettlements(position) {
    const { regionX, regionZ } = regionOf(position.x, position.z);
    return [{ regionX, regionZ }, ...neighbourRegions(regionX, regionZ)]
      .flatMap((region) => this.builder.atlas.region(region.regionX, region.regionZ).settlements)
      .sort((a, b) => distanceTo(a, position) - distanceTo(b, position));
  }

  refresh(position, hour) {
    const nearby = this.nearbySettlements(position);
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
    for (const npc of this.builder.atlas.residents(settlement)) {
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
    const agent = new ResidentAgent(npc, plan, { x: point.x, y, z: point.z });
    agent.assign(activity, point, []);
    this.agents.set(npc.id, agent);
    this.listeners.added.forEach((listener) => listener(agent));
  }

  think(agent, hour) {
    const next = whereabouts(agent.plan, agent.npc, hour);
    const sameGoal = agent.goal !== null && agent.goal.x === next.point.x && agent.goal.z === next.point.z;
    if (sameGoal && agent.activity === next.activity) return;
    agent.assign(next.activity, next.point, planRoute(agent.plan, agent.position, next.point));
  }
}
