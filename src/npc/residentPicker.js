import { bodyBox, rayBoxDistance } from '../physics/aabb.js';

export const RESIDENT_REACH = 6;

export function pickResident(agents, eye, direction, blockDistance = Infinity) {
  const limit = Math.min(RESIDENT_REACH, blockDistance);
  let best = null;
  for (const agent of agents) {
    const distance = rayBoxDistance(eye, direction, bodyBox(agent.position, agent.body));
    if (distance === null || distance > limit) continue;
    if (best === null || distance < best.distance) best = { agent, distance };
  }
  return best === null ? null : best.agent;
}
