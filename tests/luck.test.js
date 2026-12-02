import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveStats } from '../src/character/characterStats.js';
import { Species } from '../src/character/species.js';
import { Luck, RollMode, rollD20, withLuck } from '../src/combat/rolls.js';
import { rollSave } from '../src/combat/savingThrow.js';
import { RANGER } from './characterFixtures.js';

function sequence(...values) {
  const queue = [...values];
  return () => queue.shift();
}

test('Luck do Halfling: um 1 natural no d20 é rolado de novo e o novo resultado vale', () => {
  assert.equal(rollD20(sequence(1, 14), RollMode.NORMAL, Luck.REROLL_ONES), 14);
  assert.equal(rollD20(sequence(1, 1), RollMode.NORMAL, Luck.REROLL_ONES), 1, 'só uma nova rolagem');
  assert.equal(rollD20(sequence(1, 14)), 1, 'sem Luck o 1 fica');
  assert.equal(rollD20(sequence(1, 9, 6), RollMode.ADVANTAGE, Luck.REROLL_ONES), 9);
  assert.equal(rollSave(sequence(1, 12), 0, 10, RollMode.NORMAL, Luck.REROLL_ONES).success, true);
});

test('withLuck só mexe no d20; os outros dados passam direto', () => {
  const lucky = withLuck(sequence(1, 17, 1), Luck.REROLL_ONES);
  assert.equal(lucky(20), 17);
  assert.equal(lucky(6), 1);
  const plain = sequence(1);
  assert.equal(withLuck(plain, Luck.NONE), plain);
});

test('só o Halfling recebe Luck na ficha calculada', () => {
  const halfling = { ...RANGER, species: Species.HALFLING, lineage: null, size: 'small', skillChoice: null };
  assert.equal(deriveStats(halfling).luck, Luck.REROLL_ONES);
  assert.equal(deriveStats(RANGER).luck, Luck.NONE);
  assert.equal(deriveStats(halfling).size, 'small');
});
