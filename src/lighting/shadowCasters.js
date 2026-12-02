import { bodyBox } from '../physics/aabb.js';

export const MAX_SHADOW_CASTERS = 16;

function distanceSquared(a, b) {
  return (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
}

export function shadowCasters(player, agents) {
  const origin = player.position;
  const nearest = [...agents]
    .sort((a, b) => distanceSquared(a.position, origin) - distanceSquared(b.position, origin))
    .slice(0, MAX_SHADOW_CASTERS - 1);
  return [bodyBox(origin, player.dimensions), ...nearest.map((agent) => bodyBox(agent.position, agent.body))];
}
