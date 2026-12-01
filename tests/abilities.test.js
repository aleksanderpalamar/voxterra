import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITIES, Ability, abilityModifier, isAbilityScores } from '../src/character/abilities.js';

test('ABILITIES lista as seis habilidades na ordem da ficha', () => {
  assert.deepEqual(ABILITIES, [
    Ability.STRENGTH, Ability.DEXTERITY, Ability.CONSTITUTION,
    Ability.INTELLIGENCE, Ability.WISDOM, Ability.CHARISMA,
  ]);
});

test('abilityModifier segue a tabela de modificadores do SRD', () => {
  const table = [[3, -4], [8, -1], [9, -1], [10, 0], [11, 0], [12, 1], [15, 2], [17, 3], [19, 4], [20, 5]];
  for (const [score, modifier] of table) assert.equal(abilityModifier(score), modifier, `valor ${score}`);
});

test('isAbilityScores exige um inteiro para cada habilidade', () => {
  const scores = { strength: 15, dexterity: 14, constitution: 13, intelligence: 12, wisdom: 10, charisma: 8 };
  assert.equal(isAbilityScores(scores), true);
  assert.equal(isAbilityScores({ ...scores, charisma: 8.5 }), false);
  const { wisdom: _wisdom, ...missing } = scores;
  assert.equal(isAbilityScores(missing), false);
  assert.equal(isAbilityScores(null), false);
});
