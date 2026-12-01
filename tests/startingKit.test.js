import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STARTING_SHORTCUTS, createStartingInventory } from '../src/inventory/startingKit.js';
import { Item } from '../src/inventory/items.js';

test('o kit inicial traz a bolsa equipada e uma fogueira', () => {
  const inventory = createStartingInventory();
  assert.equal(inventory.hasBag, true);
  assert.equal(inventory.capacity, 10);
  assert.equal(inventory.count(Item.CAMPFIRE), 1);
  assert.equal(inventory.weight(), 10);
});

test('a fogueira do kit já fica no primeiro atalho', () => {
  assert.deepEqual(STARTING_SHORTCUTS, [Item.CAMPFIRE]);
});
