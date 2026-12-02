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

export const Luck = Object.freeze({
  NONE: 'none',
  REROLL_ONES: 'reroll-ones',
});

function d20(roll, luck) {
  const result = roll(D20);
  return luck === Luck.REROLL_ONES && result === NATURAL_ONE ? roll(D20) : result;
}

export function withLuck(roll, luck) {
  if (luck !== Luck.REROLL_ONES) return roll;
  return (sides) => (sides === D20 ? d20(roll, luck) : roll(sides));
}

export function rollD20(roll, mode = RollMode.NORMAL, luck = Luck.NONE) {
  const first = d20(roll, luck);
  if (mode === RollMode.NORMAL) return first;
  const second = d20(roll, luck);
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

export function combineModes(first, second) {
  const modes = new Set([first, second]);
  const advantage = modes.has(RollMode.ADVANTAGE);
  const disadvantage = modes.has(RollMode.DISADVANTAGE);
  if (advantage === disadvantage) return RollMode.NORMAL;
  return advantage ? RollMode.ADVANTAGE : RollMode.DISADVANTAGE;
}

export function rollDice(roll, { count, sides, bonus = 0 }, multiplier = 1) {
  let total = bonus;
  for (let die = 0; die < count * multiplier; die += 1) total += roll(sides);
  return total;
}
