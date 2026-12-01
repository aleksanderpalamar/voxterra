import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RECOVERY_RADIUS, createStash, isNearStash, recoverStash } from '../src/inventory/stash.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

const AT = Object.freeze({ x: 10.5, y: 30, z: -4.5 });

function deathInventory() {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  inventory.add(Item.STONE, 40);
  return inventory;
}

test('createStash guarda a posição, a bolsa e as pilhas; vazio não vira saco', () => {
  const stash = createStash(AT, deathInventory().takeAll());
  assert.deepEqual(stash, {
    position: AT,
    hasBag: true,
    stacks: [{ item: Item.CAMPFIRE, count: 1 }, { item: Item.STONE, count: 32 }, { item: Item.STONE, count: 8 }],
  });
  assert.equal(createStash(AT, new Inventory().takeAll()), null);
});

test('é preciso chegar a 2 blocos do saco para recuperar', () => {
  const stash = createStash(AT, deathInventory().takeAll());
  assert.equal(RECOVERY_RADIUS, 2);
  assert.equal(isNearStash(stash, { x: 12, y: 30.5, z: -4 }), true);
  assert.equal(isNearStash(stash, { x: 13, y: 30, z: -4.5 }), false);
});

test('recuperar equipa a bolsa primeiro e devolve tudo o que couber', () => {
  const stash = createStash(AT, deathInventory().takeAll());
  const inventory = new Inventory();
  assert.equal(recoverStash(inventory, stash, 12), null);
  assert.equal(inventory.hasBag, true);
  assert.equal(inventory.count(Item.STONE), 40);
  assert.equal(inventory.count(Item.CAMPFIRE), 1);
});

test('o que não couber no espaço ou no peso continua no saco', () => {
  const stash = createStash(AT, { hasBag: false, stacks: [{ item: Item.STONE, count: 32 }, { item: Item.STONE, count: 30 }] });
  const inventory = new Inventory();
  [Item.DIRT, Item.SAND, Item.SNOW, Item.ICE].forEach((item) => inventory.add(item, 1));
  const left = recoverStash(inventory, stash, 10);
  assert.equal(inventory.count(Item.STONE), 32);
  assert.deepEqual(left, { position: AT, hasBag: false, stacks: [{ item: Item.STONE, count: 30 }] });
  const weak = new Inventory();
  const heavyLeft = recoverStash(weak, createStash(AT, { hasBag: false, stacks: [{ item: Item.STONE, count: 32 }] }), 3);
  assert.equal(weak.count(Item.STONE), 15);
  assert.deepEqual(heavyLeft.stacks, [{ item: Item.STONE, count: 17 }]);
});
