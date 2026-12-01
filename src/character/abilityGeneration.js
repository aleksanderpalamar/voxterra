import { randomInt } from '../core/random.js';
import { ABILITIES, isAbilityScores } from './abilities.js';

export const AbilityMethod = Object.freeze({
  STANDARD_ARRAY: 'standard-array',
  POINT_BUY: 'point-buy',
  RANDOM: 'random',
});

export const STANDARD_ARRAY = Object.freeze([15, 14, 13, 12, 10, 8]);
export const POINT_BUY_BUDGET = 27;

const POINT_COSTS = Object.freeze({ 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 });
const DICE_PER_SCORE = 4;
const KEPT_DICE = 3;

export function pointBuyCost(scores) {
  const costs = ABILITIES.map((ability) => POINT_COSTS[scores[ability]]);
  if (costs.some((cost) => cost === undefined)) return null;
  return costs.reduce((total, cost) => total + cost, 0);
}

export function rollAbilityScore(random) {
  const dice = Array.from({ length: DICE_PER_SCORE }, () => randomInt(random, 1, 6));
  return dice
    .sort((a, b) => b - a)
    .slice(0, KEPT_DICE)
    .reduce((total, die) => total + die, 0);
}

export function rollAbilityPool(random) {
  return ABILITIES.map(() => rollAbilityScore(random));
}

function sortedValues(values) {
  return [...values].sort((a, b) => a - b);
}

function usesExactly(scores, pool) {
  const assigned = sortedValues(ABILITIES.map((ability) => scores[ability]));
  const expected = sortedValues(pool);
  return assigned.length === expected.length && assigned.every((score, index) => score === expected[index]);
}

function pointBuyProblem(scores) {
  const cost = pointBuyCost(scores);
  if (cost === null) return 'No point buy, cada valor deve ficar entre 8 e 15.';
  if (cost > POINT_BUY_BUDGET) return `O point buy gastou ${cost} pontos; o limite é ${POINT_BUY_BUDGET}.`;
  return null;
}

function randomProblem(scores, pool) {
  if (!Array.isArray(pool) || pool.length !== ABILITIES.length) return 'Faltam os seis valores rolados.';
  return usesExactly(scores, pool) ? null : 'Distribua exatamente os valores rolados.';
}

const METHOD_PROBLEMS = Object.freeze({
  [AbilityMethod.STANDARD_ARRAY]: (scores) =>
    (usesExactly(scores, STANDARD_ARRAY) ? null : 'Use cada valor do standard array exatamente uma vez.'),
  [AbilityMethod.POINT_BUY]: (scores) => pointBuyProblem(scores),
  [AbilityMethod.RANDOM]: (scores, pool) => randomProblem(scores, pool),
});

export function baseScoresProblem({ method, scores, pool = null }) {
  const problemFor = METHOD_PROBLEMS[method];
  if (!problemFor) return `Método de atributos desconhecido: ${method}.`;
  if (!isAbilityScores(scores)) return 'Defina um valor inteiro para cada uma das seis habilidades.';
  return problemFor(scores, pool);
}
