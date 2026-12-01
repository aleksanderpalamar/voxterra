import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeCharacterBadge, describeCharacterSheet } from '../src/hud/characterSheet.js';
import { Species } from '../src/character/species.js';
import { RANGER } from './characterFixtures.js';

test('describeCharacterBadge mostra nome, linhagem, classe e nível', () => {
  assert.deepEqual(describeCharacterBadge(RANGER), { name: 'Lirael', detail: 'Wood Elf · Ranger 1' });
});

test('describeCharacterBadge usa a espécie quando não há linhagem', () => {
  const dwarf = { ...RANGER, species: Species.DWARF, lineage: null, skillChoice: null };
  assert.equal(describeCharacterBadge(dwarf).detail, 'Dwarf · Ranger 1');
});

test('describeCharacterSheet identifica origem, classe, subclasse e antecedente', () => {
  const sheet = describeCharacterSheet(RANGER);
  assert.equal(sheet.title, 'Lirael');
  assert.equal(sheet.subtitle, 'Elf · Wood Elf — Ranger (Hunter) · Nível 1 — Soldier');
});

test('describeCharacterSheet lista atributos com modificador e salvaguarda', () => {
  const { abilities } = describeCharacterSheet(RANGER);
  assert.equal(abilities.length, 6);
  assert.deepEqual(abilities[0], { short: 'FOR', name: 'Força', score: 12, modifier: '+1', save: '+3', proficient: true });
  assert.deepEqual(abilities[3], { short: 'INT', name: 'Inteligência', score: 8, modifier: '−1', save: '−1', proficient: false });
});

test('describeCharacterSheet resume combate, movimento e antecedente', () => {
  const sheet = describeCharacterSheet(RANGER);
  assert.deepEqual(sheet.combat, [
    ['PV', '12'],
    ['CA', '13'],
    ['Iniciativa', '+3'],
    ['Proficiência', '+2'],
    ['Deslocamento', '35 pés'],
    ['Visão no escuro', '60 pés'],
  ]);
  assert.deepEqual(sheet.traits, [['Talentos', 'Savage Attacker'], ['Perícias', 'Athletics +3, Intimidation +2, Perception +4']]);
});

test('describeCharacterSheet indica ausência de visão no escuro', () => {
  const human = { ...RANGER, species: Species.HUMAN, lineage: null, skillChoice: 'stealth', featChoice: 'alert' };
  assert.deepEqual(describeCharacterSheet(human).combat.at(-1), ['Visão no escuro', '—']);
});
