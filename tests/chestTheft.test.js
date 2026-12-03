import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChestSession } from '../src/game/chestSession.js';
import { ChestStorage } from '../src/storage/chestStorage.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { BlockType } from '../src/world/blockTypes.js';

function setup({ owner = { settlementId: 's:1', factionId: 'f:1' } } = {}) {
  const notices = [];
  const thefts = [];
  const inventory = { onBlockBroken: () => {} };
  const world = { getBlock: () => BlockType.CHEST };
  const session = new ChestSession({
    storage: new ChestStorage(),
    inventory,
    world,
    view: {},
    ownerAt: () => owner,
    onNotice: (notice) => notices.push(notice),
    onTheft: (theftOwner, position) => thefts.push([theftOwner.settlementId, position]),
  });
  return { session, notices, thefts };
}

const target = (x) => ({ position: { x, y: 5, z: 0 } });

test('a primeira tentativa no baú de um morador só avisa, sem castigo', () => {
  const { session, notices, thefts } = setup();
  assert.equal(session.screenFor(target(1)), null);
  assert.deepEqual(notices, [InventoryNotice.CHEST_OWNED]);
  assert.deepEqual(thefts, []);
});

test('insistir no mesmo baú é furto deliberado: abre e registra o furto', () => {
  const { session, notices, thefts } = setup();
  session.screenFor(target(1));
  assert.notEqual(session.screenFor(target(1)), null);
  assert.deepEqual(thefts, [['s:1', { x: 1, y: 5, z: 0 }]]);
  assert.deepEqual(notices, [InventoryNotice.CHEST_OWNED]);
});

test('o aviso vale só para o baú avisado: outro baú avisa de novo', () => {
  const { session, thefts } = setup();
  session.screenFor(target(1));
  assert.equal(session.screenFor(target(2)), null);
  assert.deepEqual(thefts, []);
});

test('baú do jogador (fora dos móveis do povoado) abre direto, sem aviso nem castigo', () => {
  const { session, notices, thefts } = setup({ owner: null });
  assert.notEqual(session.screenFor(target(1)), null);
  assert.deepEqual(notices, []);
  assert.deepEqual(thefts, []);
});
