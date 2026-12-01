import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAbilityIncreases, abilityIncreaseProblem } from '../src/character/abilityIncrease.js';
import { BACKGROUNDS, Background } from '../src/character/backgrounds.js';

const SAGE = BACKGROUNDS[Background.SAGE];
const BASE = { strength: 8, dexterity: 12, constitution: 13, intelligence: 15, wisdom: 14, charisma: 10 };

test('aceita +2 e +1 em habilidades do antecedente', () => {
  assert.equal(abilityIncreaseProblem(SAGE, { intelligence: 2, wisdom: 1 }), null);
});

test('aceita +1 nas três habilidades do antecedente', () => {
  assert.equal(abilityIncreaseProblem(SAGE, { constitution: 1, intelligence: 1, wisdom: 1 }), null);
});

test('recusa habilidades fora do antecedente', () => {
  assert.match(abilityIncreaseProblem(SAGE, { strength: 2, wisdom: 1 }), /antecedente/);
});

test('recusa distribuições diferentes de +2/+1 e +1/+1/+1', () => {
  for (const increases of [{ intelligence: 3 }, { intelligence: 2, wisdom: 2 }, { intelligence: 1, wisdom: 1 }, {}]) {
    assert.match(abilityIncreaseProblem(SAGE, increases), /\+2\/\+1/, JSON.stringify(increases));
  }
});

test('applyAbilityIncreases soma os aumentos sem alterar os valores base', () => {
  const final = applyAbilityIncreases(BASE, { intelligence: 2, wisdom: 1 });
  assert.equal(final.intelligence, 17);
  assert.equal(final.wisdom, 15);
  assert.equal(final.strength, 8);
  assert.equal(BASE.intelligence, 15);
});
