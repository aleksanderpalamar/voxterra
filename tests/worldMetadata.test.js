import { test } from 'node:test';
import assert from 'node:assert/strict';
import { METADATA_VERSION, createWorldMetadata, parseWorldMetadata } from '../src/persistence/worldMetadata.js';
import { RANGER } from './characterFixtures.js';

const player = { x: 1.5, y: 30, z: -4.25, yaw: 0.5, pitch: -0.2 };

test('createWorldMetadata registra seed, jogador, personagem, versão e horário', () => {
  const metadata = createWorldMetadata(42, player, RANGER, 1000);
  assert.deepEqual(metadata, { version: METADATA_VERSION, seed: 42, player, character: RANGER, savedAt: 1000 });
});

test('parseWorldMetadata aceita metadados válidos com ou sem personagem', () => {
  for (const character of [RANGER, null]) {
    const metadata = createWorldMetadata(42, player, character, 1000);
    assert.deepEqual(parseWorldMetadata(structuredClone(metadata)), metadata);
  }
});

test('parseWorldMetadata migra saves da versão 1 sem personagem', () => {
  const legacy = { version: 1, seed: 42, player, savedAt: 1000 };
  assert.deepEqual(parseWorldMetadata(legacy), { version: METADATA_VERSION, seed: 42, player, character: null, savedAt: 1000 });
});

test('parseWorldMetadata preserva o mundo quando a ficha salva está corrompida', () => {
  const raw = { ...createWorldMetadata(42, player, RANGER, 1000), character: { name: 'x' } };
  const parsed = parseWorldMetadata(raw);
  assert.equal(parsed.seed, 42);
  assert.equal(parsed.character, null);
});

test('parseWorldMetadata rejeita dados ausentes, de outra versão ou corrompidos', () => {
  const valid = createWorldMetadata(42, player, null, 1000);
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
