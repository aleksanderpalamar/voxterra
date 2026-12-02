import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ContestResult, Difficulty, rollAbilityCheck, rollContest, skillBonus } from '../src/character/abilityCheck.js';
import { deriveStats } from '../src/character/characterStats.js';
import { Skill } from '../src/character/skills.js';
import { Luck, RollMode } from '../src/combat/rolls.js';
import { RANGER } from './characterFixtures.js';

function sequence(...values) {
  const queue = [...values];
  return () => queue.shift();
}

test('as CDs seguem a tabela do SRD de 5 a 30', () => {
  assert.deepEqual(Object.values(Difficulty), [5, 10, 15, 20, 25, 30]);
  assert.equal(Difficulty.MEDIUM, 15);
});

test('o teste de atributo soma d20 e bônus e passa quando iguala a CD', () => {
  const check = rollAbilityCheck(sequence(12), 3, Difficulty.MEDIUM);
  assert.deepEqual({ ...check }, { d20: 12, total: 15, dc: 15, success: true });
  assert.equal(rollAbilityCheck(sequence(11), 3, Difficulty.MEDIUM).success, false);
});

test('20 e 1 naturais não têm efeito especial em teste de atributo', () => {
  assert.equal(rollAbilityCheck(sequence(20), 0, Difficulty.NEARLY_IMPOSSIBLE).success, false);
  assert.equal(rollAbilityCheck(sequence(1), 9, Difficulty.EASY).success, true);
});

test('vantagem, desvantagem e Luck valem no teste de atributo', () => {
  assert.equal(rollAbilityCheck(sequence(4, 16), 0, 10, RollMode.ADVANTAGE).d20, 16);
  assert.equal(rollAbilityCheck(sequence(4, 16), 0, 10, RollMode.DISADVANTAGE).d20, 4);
  assert.equal(rollAbilityCheck(sequence(1, 13), 0, 10, RollMode.NORMAL, Luck.REROLL_ONES).d20, 13);
});

test('a disputa compara os totais e o empate mantém a situação', () => {
  const first = { bonus: 2 };
  const second = { bonus: 1 };
  assert.equal(rollContest(sequence(10, 8), first, second).result, ContestResult.FIRST);
  assert.equal(rollContest(sequence(5, 8), first, second).result, ContestResult.SECOND);
  assert.equal(rollContest(sequence(7, 8), first, second).result, ContestResult.TIE);
  assert.equal(rollContest(sequence(1, 9, 8), { bonus: 0, luck: Luck.REROLL_ONES }, second).first, 9);
});

test('o bônus de perícia inclui proficiência só nas perícias treinadas', () => {
  const stats = deriveStats(RANGER);
  assert.equal(skillBonus(stats, Skill.INTIMIDATION), 2, 'Soldier treina Intimidation: Car 10 + proficiência 2');
  assert.equal(skillBonus(stats, Skill.PERSUASION), 0, 'sem treino só o modificador de Carisma');
  assert.equal(skillBonus(stats, Skill.INSIGHT), 2, 'sem treino: Sab 14 dá +2');
});
