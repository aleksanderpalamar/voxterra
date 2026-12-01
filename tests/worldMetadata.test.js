import { test } from 'node:test';
import assert from 'node:assert/strict';
import { METADATA_VERSION, createWorldMetadata, parseWorldMetadata } from '../src/persistence/worldMetadata.js';
import { RANGER } from './characterFixtures.js';

const player = { x: 1.5, y: 30, z: -4.25, yaw: 0.5, pitch: -0.2 };
const survival = Object.freeze({
  hitPoints: 7, temporaryHitPoints: 2, hitDiceSpent: 1, exhaustion: 1, relentlessUsed: false, lastDeath: { x: 3, y: 40, z: -9 },
});

test('createWorldMetadata registra seed, jogador, personagem, vida, versão e horário', () => {
  const metadata = createWorldMetadata(42, player, RANGER, survival, 1000);
  assert.deepEqual(metadata, { version: METADATA_VERSION, seed: 42, player, character: RANGER, survival, savedAt: 1000 });
});

test('parseWorldMetadata aceita metadados válidos com ou sem personagem e vida', () => {
  for (const [character, state] of [[RANGER, survival], [null, null], [RANGER, { ...survival, lastDeath: null }]]) {
    const metadata = createWorldMetadata(42, player, character, state, 1000);
    assert.deepEqual(parseWorldMetadata(structuredClone(metadata)), metadata);
  }
});

test('parseWorldMetadata migra saves das versões 1 e 2', () => {
  const v1 = { version: 1, seed: 42, player, savedAt: 1000 };
  assert.deepEqual(parseWorldMetadata(v1), createWorldMetadata(42, player, null, null, 1000));
  const v2 = { version: 2, seed: 42, player, character: RANGER, savedAt: 1000 };
  assert.deepEqual(parseWorldMetadata(v2), createWorldMetadata(42, player, RANGER, null, 1000));
});

test('parseWorldMetadata preserva o mundo quando a ficha ou a vida salvas estão corrompidas', () => {
  const raw = { ...createWorldMetadata(42, player, RANGER, survival, 1000), character: { name: 'x' } };
  assert.equal(parseWorldMetadata(raw).character, null);
  for (const broken of [{ ...survival, hitPoints: -1 }, { ...survival, exhaustion: 6 }, { ...survival, relentlessUsed: 'sim' }, { ...survival, lastDeath: { x: 1 } }]) {
    const parsed = parseWorldMetadata({ ...createWorldMetadata(42, player, RANGER, broken, 1000) });
    assert.equal(parsed.seed, 42);
    assert.equal(parsed.survival, null, JSON.stringify(broken));
  }
});

test('parseWorldMetadata rejeita dados ausentes, de outra versão ou corrompidos', () => {
  const valid = createWorldMetadata(42, player, null, null, 1000);
  [
    null,
    undefined,
    'texto',
    { ...valid, version: METADATA_VERSION + 1 },
    { ...valid, seed: 'abc' },
    { ...valid, player: null },
    { ...valid, player: { ...player, y: Number.NaN } },
  ].forEach((raw) => assert.equal(parseWorldMetadata(raw), null));
});
