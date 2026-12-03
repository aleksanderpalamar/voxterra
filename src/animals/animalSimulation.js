import { crowdPushes } from '../npc/crowding.js';
import { distanceToSettlement, settlementsAround } from '../society/settlementsAround.js';
import { AnimalAgent } from './animalAgent.js';
import { penHerds } from './herds.js';

export const ANIMAL_RADIUS = 64;
export const ANIMAL_RELEASE_RADIUS = 88;
export const THINK_INTERVAL = 1;

function distanceTo(point, position) {
  return Math.hypot(point.x - position.x, point.z - position.z);
}

export class AnimalSimulation {
  constructor({ builder, owned, collider, isLoaded, random = Math.random }) {
    Object.assign(this, { builder, owned, collider, isLoaded, random });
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

  update(dt, position, obstacles = []) {
    this.sinceThink += dt;
    if (this.sinceThink >= THINK_INTERVAL) {
      this.sinceThink = 0;
      this.refresh(position);
    }
    const loaded = this.active.filter((agent) => this.isLoaded(agent.position.x, agent.position.z));
    loaded.forEach((agent) => agent.step(dt, this.collider, this.random));
    crowdPushes(loaded, obstacles).forEach((push, index) => loaded[index].shove(push, this.collider));
  }

  nearbyHerds(position) {
    return settlementsAround(this.builder.atlas, position)
      .filter((settlement) => distanceToSettlement(settlement, position) <= ANIMAL_RADIUS)
      .flatMap((settlement) => penHerds(this.builder.plan(settlement)));
  }

  refresh(position) {
    this.agents.forEach((agent, id) => {
      if (distanceTo(agent.position, position) <= ANIMAL_RELEASE_RADIUS) return;
      this.agents.delete(id);
      this.listeners.removed.forEach((listener) => listener(agent));
    });
    const wanted = [...this.nearbyHerds(position), ...this.owned.list.filter(({ spawn }) => distanceTo(spawn, position) <= ANIMAL_RADIUS)];
    wanted.forEach((animal) => this.spawn(animal));
  }

  spawn(animal) {
    if (this.agents.has(animal.id) || !this.isLoaded(animal.spawn.x, animal.spawn.z)) return;
    const agent = new AnimalAgent(animal);
    if (this.collider.collides(agent.position, agent.body)) return;
    this.agents.set(animal.id, agent);
    this.listeners.added.forEach((listener) => listener(agent));
  }
}
