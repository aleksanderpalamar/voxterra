import { Kinship } from '../society/kinship.js';
import { Profession } from '../society/professions.js';
import { Routine } from './schedule.js';
import { kinshipWith } from './regard.js';

export const GUARD_WATCH_RADIUS = 10;
export const CURIOUS_WATCH_RADIUS = 4;
export const CHAT_RADIUS = 3;

function watchRadius(agent) {
  return agent.npc.profession === Profession.GUARD ? GUARD_WATCH_RADIUS : CURIOUS_WATCH_RADIUS;
}

function nearest(agent, others, radius, accepts) {
  let best = null;
  let bestDistance = radius;
  for (const other of others) {
    if (other === agent || !accepts(other)) continue;
    const distance = Math.hypot(other.position.x - agent.position.x, other.position.z - agent.position.z);
    if (distance > bestDistance) continue;
    best = other;
    bestDistance = distance;
  }
  return best;
}

export function gazeTarget(agent, others) {
  const stranger = nearest(agent, others, watchRadius(agent), (other) => kinshipWith(agent, other) === Kinship.STRANGER);
  if (stranger !== null) return stranger.position;
  if (agent.activity !== Routine.SOCIAL) return null;
  const company = nearest(agent, others, CHAT_RADIUS, (other) => other.npc !== undefined && kinshipWith(agent, other) !== Kinship.STRANGER);
  return company?.position ?? null;
}
