const MAX_EXHAUSTION = 5;

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

function isCount(value) {
  return Number.isInteger(value) && value >= 0;
}

function parsePosition(raw) {
  if (raw === null || raw === undefined) return null;
  if (!isRecord(raw) || !['x', 'y', 'z'].every((axis) => Number.isFinite(raw[axis]))) return undefined;
  return { x: raw.x, y: raw.y, z: raw.z };
}

export function parseSurvival(raw) {
  if (!isRecord(raw)) return null;
  const counts = ['hitPoints', 'temporaryHitPoints', 'hitDiceSpent', 'exhaustion'];
  if (!counts.every((field) => isCount(raw[field])) || raw.exhaustion > MAX_EXHAUSTION) return null;
  if (typeof raw.relentlessUsed !== 'boolean') return null;
  const lastDeath = parsePosition(raw.lastDeath);
  if (lastDeath === undefined) return null;
  const suffocationExhaustion = raw.suffocationExhaustion ?? 0;
  if (!isCount(suffocationExhaustion) || suffocationExhaustion > raw.exhaustion) return null;
  return {
    hitPoints: raw.hitPoints,
    temporaryHitPoints: raw.temporaryHitPoints,
    hitDiceSpent: raw.hitDiceSpent,
    exhaustion: raw.exhaustion,
    relentlessUsed: raw.relentlessUsed,
    suffocationExhaustion,
    lastDeath,
  };
}
