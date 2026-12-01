import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAG_SLOTS, BASE_SLOTS, Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

test('sem bolsa o inventário tem 5 espaços; com bolsa, 10', () => {
  assert.equal(BASE_SLOTS, 5);
  assert.equal(BAG_SLOTS, 5);
  assert.equal(new Inventory().capacity, 5);
  assert.equal(new Inventory({ hasBag: true }).capacity, 10);
});

test('add empilha até 32 e depois usa espaços livres', () => {
  const inventory = new Inventory();
  assert.equal(inventory.add(Item.STONE, 40), 40);
  assert.deepEqual(inventory.slots.slice(0, 3), [{ item: Item.STONE, count: 32 }, { item: Item.STONE, count: 8 }, null]);
  assert.equal(inventory.count(Item.STONE), 40);
});

test('add para quando acabam os espaços e devolve quanto coube', () => {
  const inventory = new Inventory();
  assert.equal(inventory.add(Item.DIRT, 32 * 5 + 7), 32 * 5);
  assert.equal(inventory.spaceFor(Item.DIRT), 0);
  assert.equal(inventory.spaceFor(Item.STONE), 0);
});

test('remove tira do fim das pilhas e libera o espaço vazio', () => {
  const inventory = new Inventory();
  inventory.add(Item.STONE, 33);
  assert.equal(inventory.remove(Item.STONE, 2), 2);
  assert.deepEqual(inventory.slots.slice(0, 2), [{ item: Item.STONE, count: 31 }, null]);
  assert.equal(inventory.remove(Item.CAMPFIRE, 1), 0);
});

test('items lista cada item guardado uma única vez', () => {
  const inventory = new Inventory();
  assert.deepEqual(inventory.items(), []);
  inventory.add(Item.STONE, 40);
  inventory.add(Item.LONGSWORD, 1);
  assert.deepEqual(inventory.items(), [Item.STONE, Item.LONGSWORD]);
});

test('weight soma itens e a bolsa equipada', () => {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.STONE, 10);
  inventory.add(Item.OAK_LEAVES, 3);
  assert.equal(inventory.weight(), 10 * 6 + 3 * 0.5 + 5);
});

test('takeAll esvazia tudo, inclusive a bolsa, e restore devolve', () => {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  inventory.add(Item.STONE, 3);
  const taken = inventory.takeAll();
  assert.deepEqual(taken, { hasBag: true, stacks: [{ item: Item.CAMPFIRE, count: 1 }, { item: Item.STONE, count: 3 }] });
  assert.equal(inventory.capacity, 5);
  assert.equal(inventory.weight(), 0);
});

test('snapshot e fromSnapshot preservam os espaços e a bolsa', () => {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.SAND, 4);
  const copy = Inventory.fromSnapshot(inventory.snapshot());
  assert.deepEqual(copy.snapshot(), inventory.snapshot());
  assert.equal(copy.capacity, 10);
});

test('takeFromSlot tira a quantidade pedida de um espaço específico', () => {
  const inventory = new Inventory();
  inventory.add(Item.STONE, 40);
  assert.deepEqual(inventory.takeFromSlot(0, 1), { item: Item.STONE, count: 1 });
  assert.deepEqual(inventory.takeFromSlot(1, 99), { item: Item.STONE, count: 8 });
  assert.equal(inventory.slots[1], null);
  assert.equal(inventory.takeFromSlot(3, 1), null);
});
