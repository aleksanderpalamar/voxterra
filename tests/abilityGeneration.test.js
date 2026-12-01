import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from '../src/core/random.js';
import {
  AbilityMethod,
  POINT_BUY_BUDGET,
  STANDARD_ARRAY,
  baseScoresProblem,
  pointBuyCost,
  rollAbilityPool,
  rollAbilityScore,
} from '../src/character/abilityGeneration.js';

const STANDARD = { strength: 15, dexterity: 14, constitution: 13, intelligence: 12, wisdom: 10, charisma: 8 };

function sequence(values) {
  let index = 0;
  return () => values[index++];
}

test('STANDARD_ARRAY e orçamento do point buy seguem o SRD', () => {
  assert.deepEqual(STANDARD_ARRAY, [15, 14, 13, 12, 10, 8]);
  assert.equal(POINT_BUY_BUDGET, 27);
});

test('pointBuyCost usa a tabela de custos do SRD', () => {
  const all = (score) => Object.fromEntries(Object.keys(STANDARD).map((ability) => [ability, score]));
  assert.equal(pointBuyCost(all(8)), 0);
  assert.equal(pointBuyCost(STANDARD), 9 + 7 + 5 + 4 + 2 + 0);
  assert.equal(pointBuyCost({ ...all(8), strength: 14 }), 7);
});

test('pointBuyCost recusa valores fora de 8 a 15', () => {
  assert.equal(pointBuyCost({ ...STANDARD, strength: 16 }), null);
  assert.equal(pointBuyCost({ ...STANDARD, charisma: 7 }), null);
});

test('rollAbilityScore soma os três maiores de quatro d6', () => {
  assert.equal(rollAbilityScore(sequence([0, 0.99, 0.5, 0.2])), 6 + 4 + 2);
});

test('rollAbilityPool gera seis valores entre 3 e 18, reproduzíveis pela seed', () => {
  const pool = rollAbilityPool(createRandom(42));
  assert.equal(pool.length, 6);
  assert.ok(pool.every((score) => Number.isInteger(score) && score >= 3 && score <= 18));
  assert.deepEqual(rollAbilityPool(createRandom(42)), pool);
});

test('standard array aceita cada valor usado exatamente uma vez', () => {
  assert.equal(baseScoresProblem({ method: AbilityMethod.STANDARD_ARRAY, scores: STANDARD }), null);
  const repeated = { ...STANDARD, charisma: 15 };
  assert.match(baseScoresProblem({ method: AbilityMethod.STANDARD_ARRAY, scores: repeated }), /standard array/i);
});

test('point buy aceita até 27 pontos e recusa acima disso', () => {
  const spent = { strength: 15, dexterity: 15, constitution: 15, intelligence: 8, wisdom: 8, charisma: 8 };
  assert.equal(baseScoresProblem({ method: AbilityMethod.POINT_BUY, scores: spent }), null);
  const over = { ...spent, intelligence: 10 };
  assert.match(baseScoresProblem({ method: AbilityMethod.POINT_BUY, scores: over }), /27/);
  const outOfRange = { ...spent, wisdom: 16 };
  assert.match(baseScoresProblem({ method: AbilityMethod.POINT_BUY, scores: outOfRange }), /8 e 15/);
});

test('rolagem exige distribuir exatamente os valores rolados', () => {
  const pool = [16, 12, 11, 10, 9, 7];
  const scores = { strength: 7, dexterity: 16, constitution: 12, intelligence: 11, wisdom: 10, charisma: 9 };
  assert.equal(baseScoresProblem({ method: AbilityMethod.RANDOM, scores, pool }), null);
  assert.match(baseScoresProblem({ method: AbilityMethod.RANDOM, scores: { ...scores, strength: 18 }, pool }), /rolados/);
  assert.match(baseScoresProblem({ method: AbilityMethod.RANDOM, scores }), /rolados/);
});

test('baseScoresProblem recusa método desconhecido e valores incompletos', () => {
  assert.match(baseScoresProblem({ method: 'heroic', scores: STANDARD }), /método/i);
  const { charisma: _charisma, ...missing } = STANDARD;
  assert.match(baseScoresProblem({ method: AbilityMethod.STANDARD_ARRAY, scores: missing }), /seis/);
});
