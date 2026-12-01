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
    { ...RANGER, abilityScores: { ...RANGER.abilityScores, wisdom: 21 } },
    { ...RANGER, abilityScores: { ...RANGER.abilityScores, wisdom: 'alta' } },
  ].forEach((raw) => assert.equal(parseCharacter(raw), null, JSON.stringify(raw)));
});
