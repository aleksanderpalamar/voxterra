import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classWeaponOf } from '../src/inventory/classWeapons.js';
import { Inventory } from '../src/inventory/inventory.js';
import { createStartingInventory, grantClassWeapon, startingShortcuts } from '../src/inventory/startingKit.js';
import { Item } from '../src/inventory/items.js';

test('cada subclasse começa com a sua arma', () => {
  assert.equal(classWeaponOf('evoker'), Item.ARCANE_STAFF);
  assert.equal(classWeaponOf('circle-of-the-land'), Item.DRUIDIC_STAFF);
  assert.equal(classWeaponOf('hunter'), Item.LONGBOW);
  assert.equal(classWeaponOf('champion'), Item.LONGSWORD);
  assert.equal(classWeaponOf('desconhecida'), null);
});

test('o kit inicial traz a bolsa equipada, uma fogueira e a arma da classe', () => {
  const inventory = createStartingInventory(Item.LONGSWORD);
  assert.equal(inventory.hasBag, true);
  assert.equal(inventory.capacity, 10);
  assert.equal(inventory.count(Item.CAMPFIRE), 1);
  assert.equal(inventory.count(Item.LONGSWORD), 1);
  assert.equal(inventory.weight(), 13);
  assert.equal(createStartingInventory(null).weight(), 10);
});

test('a fogueira fica no primeiro atalho e a arma no segundo', () => {
  assert.deepEqual(startingShortcuts(Item.LONGBOW), [Item.CAMPFIRE, Item.LONGBOW]);
  assert.deepEqual(startingShortcuts(null), [Item.CAMPFIRE]);
});

test('saves antigos recebem a arma da classe no primeiro atalho livre', () => {
  const inventory = createStartingInventory(null);
  const shortcuts = grantClassWeapon(inventory, [Item.CAMPFIRE, null, null, null, null], Item.ARCANE_STAFF);
  assert.equal(inventory.count(Item.ARCANE_STAFF), 1);
  assert.deepEqual(shortcuts, [Item.CAMPFIRE, Item.ARCANE_STAFF, null, null, null]);
});

test('a arma não é duplicada e, sem atalho livre, fica só no inventário', () => {
  const owned = createStartingInventory(Item.LONGBOW);
  const shortcuts = [Item.CAMPFIRE, null, null, null, null];
  assert.equal(grantClassWeapon(owned, shortcuts, Item.LONGBOW), shortcuts);
  assert.equal(owned.count(Item.LONGBOW), 1);
  const full = createStartingInventory(null);
  const busy = [Item.CAMPFIRE, Item.STONE, Item.DIRT, Item.SAND, Item.SNOW];
  assert.deepEqual(grantClassWeapon(full, busy, Item.LONGBOW), busy);
  assert.equal(full.count(Item.LONGBOW), 1);
});

test('sem espaço no inventário, a arma não é dada', () => {
  const inventory = new Inventory();
  [Item.STONE, Item.DIRT, Item.SAND, Item.SNOW, Item.ICE].forEach((item) => inventory.add(item, 32));
  const shortcuts = [null, null, null, null, null];
  assert.equal(grantClassWeapon(inventory, shortcuts, Item.LONGSWORD), shortcuts);
  assert.equal(inventory.count(Item.LONGSWORD), 0);
});
