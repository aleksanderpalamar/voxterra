import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveStats } from '../src/character/characterStats.js';
import { CharacterClass } from '../src/character/classes.js';
import { OriginFeat } from '../src/character/feats.js';
import { Skill } from '../src/character/skills.js';
import { Species } from '../src/character/species.js';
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

test('Dwarven Toughness soma 1 PV por nível', () => {
  const dwarf = { ...RANGER, species: Species.DWARF, lineage: null, skillChoice: null };
  assert.equal(deriveStats(dwarf).hitPoints, 10 + 2 + 1);
});

test('deriveStats lista perícias proficientes com bônus, do antecedente e da espécie', () => {
  assert.deepEqual(deriveStats(RANGER).skills, [
    { skill: Skill.ATHLETICS, bonus: 3 },
    { skill: Skill.INTIMIDATION, bonus: 2 },
    { skill: Skill.PERCEPTION, bonus: 4 },
  ]);
});

test('deriveStats reúne o talento do antecedente e o da espécie', () => {
  assert.deepEqual(deriveStats(RANGER).feats, [OriginFeat.SAVAGE_ATTACKER]);
  const human = { ...RANGER, species: Species.HUMAN, lineage: null, skillChoice: Skill.STEALTH, featChoice: OriginFeat.ALERT };
  assert.deepEqual(deriveStats(human).feats, [OriginFeat.SAVAGE_ATTACKER, OriginFeat.ALERT]);
});
