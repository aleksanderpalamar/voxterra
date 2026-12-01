import { mapAbilities } from './abilities.js';

const ALLOWED_PATTERNS = Object.freeze(['1,2', '1,1,1']);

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
