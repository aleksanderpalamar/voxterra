import { test } from 'node:test';
import assert from 'node:assert/strict';
import { METADATA_VERSION, createWorldMetadata, parseWorldMetadata } from '../src/persistence/worldMetadata.js';
import { Item } from '../src/inventory/items.js';
import { KitEdition } from '../src/inventory/startingKit.js';
import { RANGER } from './characterFixtures.js';

const player = { x: 1.5, y: 30, z: -4.25, yaw: 0.5, pitch: -0.2 };
const survival = Object.freeze({
  hitPoints: 7, temporaryHitPoints: 2, hitDiceSpent: 1, exhaustion: 1, relentlessUsed: false, suffocationExhaustion: 0, lastDeath: { x: 3, y: 40, z: -9 },
});
const inventory = Object.freeze({
  inventory: { hasBag: false, slots: [{ item: Item.STONE, count: 3 }, null, null, null, null] },
  hotbar: [Item.STONE, null, null, null, null],
  stashes: [{ position: { x: 1, y: 30, z: 2 }, hasBag: true, stacks: [{ item: Item.CAMPFIRE, count: 1 }] }],
});

function metadata(overrides = {}) {
  return createWorldMetadata({ seed: 42, player, character: RANGER, survival, inventory, savedAt: 1000, ...overrides });
}

test('createWorldMetadata registra seed, jogador, personagem, vida, inventário, versão e horário', () => {
  assert.deepEqual(metadata(), { version: METADATA_VERSION, seed: 42, player, character: RANGER, survival, inventory, time: null, social: null, storage: null, animals: null, beds: null, savedAt: 1000 });
  assert.equal(METADATA_VERSION, 5);
});

test('o horário do mundo é salvo e lido de volta; saves antigos ou inválidos ficam sem horário', () => {
  assert.equal(parseWorldMetadata(structuredClone(metadata({ time: 4321.5 }))).time, 4321.5);
  const legacy = structuredClone(metadata());
  delete legacy.time;
  assert.equal(parseWorldMetadata(legacy).time, null);
  assert.equal(parseWorldMetadata(structuredClone(metadata({ time: -5 }))).time, null);
  assert.equal(parseWorldMetadata({ ...structuredClone(metadata()), time: 'noon' }).time, null);
});

test('a memória social é salva junto; saves antigos ou com lixo ficam sem ela', () => {
  const social = { reputation: [['["player","npc","n"]', 5]], lockouts: [], favors: [], serviceUses: [], lodging: null };
  assert.deepEqual(parseWorldMetadata(structuredClone(metadata({ social }))).social, social);
  assert.equal(parseWorldMetadata(structuredClone(metadata())).social, null);
  assert.equal(parseWorldMetadata({ ...structuredClone(metadata()), social: 'x' }).social, null);
});

test('parseWorldMetadata aceita metadados válidos com ou sem personagem, vida e inventário', () => {
  for (const overrides of [{ character: null, survival: null, inventory: null }, { survival: { ...survival, lastDeath: null }, inventory: null }]) {
    const raw = metadata(overrides);
    assert.deepEqual(parseWorldMetadata(structuredClone(raw)), raw);
  }
  const parsed = parseWorldMetadata(structuredClone(metadata()));
  assert.deepEqual(parsed, metadata({ inventory: { ...inventory, kit: KitEdition.CLASS_WEAPON } }));
});

test('a edição do kit salva é lida de volta; um valor inválido vira o kit da versão', () => {
  const current = parseWorldMetadata(structuredClone(metadata({ inventory: { ...inventory, kit: KitEdition.TRAINING_DUMMY } })));
  assert.equal(current.inventory.kit, KitEdition.TRAINING_DUMMY);
  const invalid = parseWorldMetadata(structuredClone(metadata({ inventory: { ...inventory, kit: 99 } })));
  assert.equal(invalid.inventory.kit, KitEdition.CLASS_WEAPON);
});

test('inventários da versão 4 são marcados como kit sem a arma da classe', () => {
  const v4 = { ...structuredClone(metadata()), version: 4 };
  assert.equal(parseWorldMetadata(v4).inventory.kit, KitEdition.CAMPFIRE_ONLY);
  assert.equal(parseWorldMetadata(v4).version, METADATA_VERSION);
});

test('parseWorldMetadata migra saves das versões 1, 2 e 3', () => {
  const v1 = { version: 1, seed: 42, player, savedAt: 1000 };
  assert.deepEqual(parseWorldMetadata(v1), metadata({ character: null, survival: null, inventory: null }));
  const v2 = { version: 2, seed: 42, player, character: RANGER, savedAt: 1000 };
  assert.deepEqual(parseWorldMetadata(v2), metadata({ survival: null, inventory: null }));
  const v3 = { version: 3, seed: 42, player, character: RANGER, survival, savedAt: 1000 };
  assert.deepEqual(parseWorldMetadata(v3), metadata({ inventory: null }));
});

test('parseWorldMetadata preserva o mundo quando ficha, vida ou inventário salvos estão corrompidos', () => {
  assert.equal(parseWorldMetadata({ ...metadata(), character: { name: 'x' } }).character, null);
  for (const broken of [{ ...survival, hitPoints: -1 }, { ...survival, exhaustion: 6 }, { ...survival, relentlessUsed: 'sim' }, { ...survival, lastDeath: { x: 1 } }]) {
    const parsed = parseWorldMetadata(metadata({ survival: broken }));
    assert.equal(parsed.seed, 42);
    assert.equal(parsed.survival, null, JSON.stringify(broken));
  }
  const brokenInventories = [
    { ...inventory, hotbar: 'x' },
    { ...inventory, inventory: { hasBag: false, slots: [{ item: 'diamond', count: 1 }] } },
    { ...inventory, inventory: { hasBag: false, slots: [{ item: Item.STONE, count: 33 }] } },
    { ...inventory, inventory: { hasBag: false, slots: Array(6).fill(null) } },
    { ...inventory, stashes: [{ position: { x: 1 }, hasBag: false, stacks: [] }] },
    { ...inventory, stashes: [{ position: { x: 1, y: 2, z: 3 }, hasBag: 'sim', stacks: [] }] },
  ];
  for (const broken of brokenInventories) {
    assert.equal(parseWorldMetadata(metadata({ inventory: broken })).inventory, null, JSON.stringify(broken));
  }
});

test('parseWorldMetadata rejeita dados ausentes, de outra versão ou corrompidos', () => {
  const valid = metadata({ character: null, survival: null, inventory: null });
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

test('o conteúdo dos baús é salvo junto; saves antigos ou com lixo ficam sem ele', () => {
  const storage = { '4,30,-7': [{ item: 'planks', count: 12 }, null] };
  assert.deepEqual(parseWorldMetadata(structuredClone(metadata({ storage }))).storage, storage);
  assert.equal(parseWorldMetadata(structuredClone(metadata())).storage, null);
  assert.equal(parseWorldMetadata({ ...structuredClone(metadata()), storage: 7 }).storage, null);
});

test('os animais do jogador e a produção recolhida são salvos junto', () => {
  const animals = { owned: { nextId: 2, animals: [{ id: 'owned:1', species: 'cow', spawn: { x: 1, y: 30, z: 2 } }] }, produce: { 'owned:1': 12 } };
  assert.deepEqual(parseWorldMetadata(structuredClone(metadata({ animals }))).animals, animals);
  assert.equal(parseWorldMetadata(structuredClone(metadata())).animals, null);
});

test('as camas do jogador são salvas junto; saves antigos ficam sem registro', () => {
  const beds = { owned: ['1,40,-3'] };
  assert.deepEqual(parseWorldMetadata(structuredClone(metadata({ beds }))).beds, beds);
  assert.equal(parseWorldMetadata(structuredClone(metadata())).beds, null);
});
