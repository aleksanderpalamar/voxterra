import { Profession } from '../society/professions.js';
import { Routine } from './schedule.js';
import { Regard, isWatchful, regardOf } from './regard.js';

export const GUARD_WATCH_RADIUS = 10;
export const CURIOUS_WATCH_RADIUS = 4;
export const WARY_WATCH_RADIUS = 8;
export const CHAT_RADIUS = 3;

function watchRadius(agent, regard) {
  if (agent.npc.profession === Profession.GUARD) return GUARD_WATCH_RADIUS;
  return regard === Regard.DISTRUSTED_VISITOR ? WARY_WATCH_RADIUS : CURIOUS_WATCH_RADIUS;
}

function distance(agent, other) {
  return Math.hypot(other.position.x - agent.position.x, other.position.z - agent.position.z);
}

function nearest(agent, others, accepts) {
  let best = null;
  let bestDistance = Infinity;
  for (const other of others) {
    if (other === agent) continue;
    const range = distance(agent, other);
    if (range >= bestDistance || !accepts(other, range)) continue;
    best = other;
    bestDistance = range;
  }
  return best;
}

function watched(agent, others) {
  return nearest(agent, others, (other, range) => {
    const regard = regardOf(agent, other);
    return isWatchful(regard) && range <= watchRadius(agent, regard);
  });
}

function company(agent, others) {
  const local = (other, range) => other.npc !== undefined && range <= CHAT_RADIUS && !isWatchful(regardOf(agent, other));
  const companion = nearest(agent, others, (other, range) => local(other, range) && regardOf(agent, other) === Regard.COMPANION);
  return companion ?? nearest(agent, others, local);
}

export function gazeTarget(agent, others) {
  const suspect = watched(agent, others);
  if (suspect !== null) return suspect.position;
  if (agent.activity !== Routine.SOCIAL) return null;
  return company(agent, others)?.position ?? null;
}
