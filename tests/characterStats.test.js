import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveStats } from '../src/character/characterStats.js';
import { CharacterClass } from '../src/character/classes.js';
import { RANGER } from './characterFixtures.js';

test('deriveStats calcula modificadores, PV, CA e iniciativa do nível 1', () => {
  const stats = deriveStats(RANGER);
  assert.deepEqual(stats.modifiers, {
    strength: 1, dexterity: 3, constitution: 2, intelligence: -1, wisdom: 2, charisma: 0,
  });
  assert.equal(stats.proficiencyBonus, 2);
  assert.equal(stats.hitPoints, 10 + 2);
  assert.equal(stats.armorClass, 10 + 3);
  assert.equal(stats.initiative, 3);
});

test('deriveStats soma proficiência apenas nas salvaguardas da classe', () => {
  const { savingThrows } = deriveStats(RANGER);
  assert.deepEqual(savingThrows, {
    strength: 3, dexterity: 5, constitution: 2, intelligence: -1, wisdom: 2, charisma: 0,
  });
});

test('deriveStats usa deslocamento e visão no escuro da espécie e linhagem', () => {
  assert.deepEqual(
    (({ speed, darkvision }) => ({ speed, darkvision }))(deriveStats(RANGER)),
    { speed: 35, darkvision: 60 },
  );
});

test('deriveStats usa o dado de vida da classe nos PV iniciais', () => {
  const wizard = {
    ...RANGER,
    characterClass: CharacterClass.WIZARD,
    subclass: 'evoker',
    abilityScores: { ...RANGER.abilityScores, constitution: 8 },
  };
  assert.equal(deriveStats(wizard).hitPoints, 6 - 1);
});
