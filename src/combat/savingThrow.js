import { Luck, RollMode, rollD20 } from './rolls.js';

export function rollSave(roll, bonus, dc, mode = RollMode.NORMAL, luck = Luck.NONE) {
  const d20 = rollD20(roll, mode, luck);
  const total = d20 + bonus;
  return Object.freeze({ d20, total, dc, success: total >= dc });
}

export function saveDamage(damage, success, halfOnSave) {
  if (!success) return damage;
  return halfOnSave ? Math.floor(damage / 2) : 0;
}

export function concentrationDC(damage) {
  return Math.max(10, Math.floor(damage / 2));
}
