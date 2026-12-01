export const RollMode = Object.freeze({
  NORMAL: 'normal',
  ADVANTAGE: 'advantage',
  DISADVANTAGE: 'disadvantage',
});

export const AttackOutcome = Object.freeze({
  MISS: 'miss',
  HIT: 'hit',
  CRITICAL: 'critical',
});

const D20 = 20;
const NATURAL_ONE = 1;
const NATURAL_TWENTY = 20;

export function rollD20(roll, mode = RollMode.NORMAL) {
  const first = roll(D20);
  if (mode === RollMode.NORMAL) return first;
  const second = roll(D20);
  return mode === RollMode.ADVANTAGE ? Math.max(first, second) : Math.min(first, second);
}

export function attackOutcome(d20, total, armorClass) {
  if (d20 === NATURAL_TWENTY) return AttackOutcome.CRITICAL;
  if (d20 === NATURAL_ONE) return AttackOutcome.MISS;
  return total >= armorClass ? AttackOutcome.HIT : AttackOutcome.MISS;
}

export function rollDamage(roll, { count, sides }, modifier, outcome) {
  if (outcome === AttackOutcome.MISS) return 0;
  const dice = outcome === AttackOutcome.CRITICAL ? count * 2 : count;
  let total = modifier;
  for (let die = 0; die < dice; die += 1) total += roll(sides);
  return Math.max(0, total);
}
