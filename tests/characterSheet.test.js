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
  assert.deepEqual(sheet.traits, [['Espécie', 'Médio'], ['Talentos', 'Savage Attacker'], ['Perícias', 'Athletics +3, Intimidation +2, Perception +4']]);
});

test('describeCharacterSheet indica ausência de visão no escuro', () => {
  const human = { ...RANGER, species: Species.HUMAN, lineage: null, skillChoice: 'stealth', featChoice: 'alert' };
  assert.deepEqual(describeCharacterSheet(human).combat.at(-1), ['Visão no escuro', '—']);
});

test('a ficha mostra tamanho, traços, resistências e magias da espécie, e o selo diz a espécie e a linhagem', () => {
  const tiefling = { ...RANGER, species: Species.TIEFLING, lineage: 'infernal', size: 'small', spellAbility: 'charisma', skillChoice: null };
  const sheet = describeCharacterSheet(tiefling);
  assert.deepEqual(sheet.traits[0], ['Espécie', 'Pequeno · Resistência a fogo · Magias da espécie: Fire Bolt, Thaumaturgy']);
  assert.equal(describeCharacterBadge(tiefling).detail, 'Tiefling (Infernal) · Ranger 1');
  const halfling = { ...RANGER, species: Species.HALFLING, lineage: null, size: 'small', skillChoice: null };
  assert.equal(describeCharacterSheet(halfling).traits[0][1], 'Pequeno · Brave · Halfling Nimbleness · Luck · Naturally Stealthy');
  assert.equal(describeCharacterBadge(RANGER).detail, 'Wood Elf · Ranger 1');
});
