import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChestSession } from '../src/game/chestSession.js';
import { InventorySession } from '../src/game/inventorySession.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { Item } from '../src/inventory/items.js';
import { ChestStorage } from '../src/storage/chestStorage.js';
import { BlockType } from '../src/world/blockTypes.js';

const AT = Object.freeze({ x: 3, y: 10, z: 5 });

function setup({ insideSettlement = false } = {}) {
  const blocks = new Map([[`${AT.x},${AT.y},${AT.z}`, BlockType.CHEST]]);
  const world = {
    getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? BlockType.AIR,
    setBlock: (x, y, z, block) => blocks.set(`${x},${y},${z}`, block),
  };
  const notices = [];
  const inventory = new InventorySession({ world, onNotice: (notice) => notices.push(notice) });
  inventory.strength = 15;
  const storage = new ChestStorage();
  const view = { show() {}, hide() {}, render(model) { this.model = model; } };
  const owner = insideSettlement ? { settlementId: 's:1', factionId: 'f:1' } : null;
  const chests = new ChestSession({ storage, inventory, world, view, ownerAt: () => owner, onNotice: (notice) => notices.push(notice), onTheft: () => {} });
  return { chests, storage, inventory, notices, view };
}

test('mirar num baú seu abre a tela de guardar e retirar', () => {
  const { chests, inventory, storage, view } = setup();
  inventory.inventory.add(Item.PLANKS, 6);
  const screen = chests.screenFor({ position: AT });
  screen.open();
  view.handlers = null;
  screen.move(() => storage.store(inventory.inventory, 0, AT));
  assert.equal(storage.contentsAt(AT).count(Item.PLANKS), 6);
  assert.equal(view.model.chestSlots[0].name, 'Planks');
});

test('o baú de um morador não abre na primeira tentativa; blocos que não são baú também não', () => {
  const owned = setup({ insideSettlement: true });
  assert.equal(owned.chests.screenFor({ position: AT }), null);
  assert.deepEqual(owned.notices, [InventoryNotice.CHEST_OWNED]);
  assert.equal(setup().chests.screenFor({ position: { x: 0, y: 0, z: 0 } }), null);
  assert.equal(setup().chests.screenFor(null), null);
});

test('quebrar o baú espalha o que havia dentro no chão', () => {
  const { inventory, storage } = setup();
  storage.contentsAt(AT).add(Item.GOLD_PIECE, 30);
  inventory.breakAt(AT);
  assert.equal(inventory.droppedItems.list.length, 1);
  assert.equal(inventory.droppedItems.list[0].item, Item.GOLD_PIECE);
  assert.equal(inventory.count(Item.CHEST), 1);
});
