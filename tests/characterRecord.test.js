import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCharacter } from '../src/character/characterRecord.js';
import { RANGER } from './characterFixtures.js';

test('parseCharacter restaura uma ficha salva válida', () => {
  const parsed = parseCharacter(structuredClone(RANGER));
  assert.deepEqual(parsed, RANGER);
  assert.ok(Object.isFrozen(parsed));
});

test('parseCharacter recusa fichas corrompidas', () => {
  [
    null,
    'Lirael',
    { ...RANGER, name: '' },
    { ...RANGER, level: 2 },
    { ...RANGER, species: 'goblin' },
    { ...RANGER, lineage: null },
    { ...RANGER, subclass: 'champion' },
    { ...RANGER, background: 'noble' },
    { ...RANGER, skillChoice: 'arcana' },
    { ...RANGER, skillChoice: undefined },
    { ...RANGER, featChoice: 'alert' },
    { ...RANGER, appearance: { skinTone: 'slate', hairColor: 'auburn' } },
    { ...RANGER, appearance: 'bonita' },
    { ...RANGER, abilityScores: { ...RANGER.abilityScores, wisdom: 21 } },
    { ...RANGER, abilityScores: { ...RANGER.abilityScores, wisdom: 'alta' } },
  ].forEach((raw) => assert.equal(parseCharacter(raw), null, JSON.stringify(raw)));
});

test('parseCharacter aceita fichas antigas sem escolhas quando a espécie não tem escolhas', () => {
  const { skillChoice: _skill, featChoice: _feat, appearance: _appearance, ...legacy } = { ...RANGER, species: 'dwarf', lineage: null };
  const parsed = parseCharacter(legacy);
  assert.notEqual(parsed, null);
  assert.equal(parsed.skillChoice, null);
  assert.equal(parsed.featChoice, null);
});

test('parseCharacter dá a aparência padrão da linhagem a fichas salvas antes dela existir', () => {
  const { appearance: _appearance, ...legacy } = structuredClone(RANGER);
  const parsed = parseCharacter(legacy);
  assert.deepEqual(parsed.appearance, { skinTone: 'sand', hairColor: 'chestnut' });
  assert.ok(Object.isFrozen(parsed.appearance));
});
