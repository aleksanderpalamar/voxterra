import { Luck, RollMode, rollD20 } from '../combat/rolls.js';
import { SKILLS } from './skills.js';

export const Difficulty = Object.freeze({
  VERY_EASY: 5,
  EASY: 10,
  MEDIUM: 15,
  HARD: 20,
  VERY_HARD: 25,
  NEARLY_IMPOSSIBLE: 30,
});

export const ContestResult = Object.freeze({
  FIRST: 'first',
  SECOND: 'second',
  TIE: 'tie',
});

export function rollAbilityCheck(roll, bonus, dc, mode = RollMode.NORMAL, luck = Luck.NONE) {
  const d20 = rollD20(roll, mode, luck);
  const total = d20 + bonus;
  return Object.freeze({ d20, total, dc, success: total >= dc });
}

function contestResult(first, second) {
  if (first === second) return ContestResult.TIE;
  return first > second ? ContestResult.FIRST : ContestResult.SECOND;
}

function contestTotal(roll, { bonus, luck = Luck.NONE }) {
  return rollD20(roll, RollMode.NORMAL, luck) + bonus;
}

export function rollContest(roll, firstSide, secondSide) {
  const first = contestTotal(roll, firstSide);
  const second = contestTotal(roll, secondSide);
  return Object.freeze({ first, second, result: contestResult(first, second) });
}

export function skillBonus(stats, skill) {
  const trained = stats.skills.find((entry) => entry.skill === skill);
  if (trained !== undefined) return trained.bonus;
  return stats.modifiers[SKILLS[skill].ability];
}
