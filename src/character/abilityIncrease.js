import { mapAbilities } from './abilities.js';

export const IncreaseMode = Object.freeze({
  SPLIT: 'split',
  SPREAD: 'spread',
});

const ALLOWED_PATTERNS = Object.freeze(['1,2', '1,1,1']);

export function splitIncreases(primary, secondary) {
  return { [primary]: 2, [secondary]: 1 };
}

export function spreadIncreases(background) {
  return Object.fromEntries(background.abilities.map((ability) => [ability, 1]));
}

function patternOf(increases) {
  return Object.values(increases)
    .sort((a, b) => a - b)
    .join(',');
}

export function abilityIncreaseProblem(background, increases) {
  const abilities = Object.keys(increases);
  if (!abilities.every((ability) => background.abilities.includes(ability))) {
    return `Os aumentos devem usar as habilidades do antecedente ${background.name}.`;
  }
  if (!ALLOWED_PATTERNS.includes(patternOf(increases))) {
    return 'Distribua os aumentos do antecedente como +2/+1 ou +1/+1/+1.';
  }
  return null;
}

export function applyAbilityIncreases(scores, increases) {
  return mapAbilities((ability) => scores[ability] + (increases[ability] ?? 0));
}
