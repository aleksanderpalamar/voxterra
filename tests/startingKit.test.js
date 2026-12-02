import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classWeaponOf } from '../src/inventory/classWeapons.js';
import { Inventory } from '../src/inventory/inventory.js';
import { CURRENT_KIT, KitEdition, Shortcut, createStartingInventory, grantItem, openingKit, startingShortcuts } from '../src/inventory/startingKit.js';
import { Item } from '../src/inventory/items.js';

test('cada subclasse começa com a sua arma', () => {
  assert.equal(classWeaponOf('evoker'), Item.ARCANE_STAFF);
  assert.equal(classWeaponOf('circle-of-the-land'), Item.DRUIDIC_STAFF);
  assert.equal(classWeaponOf('hunter'), Item.LONGBOW);
  assert.equal(classWeaponOf('champion'), Item.LONGSWORD);
  assert.equal(classWeaponOf('desconhecida'), null);
});

test('o kit inicial traz a bolsa, uma fogueira, a arma da classe e um boneco de treino', () => {
  const inventory = createStartingInventory(Item.LONGSWORD);
  assert.equal(inventory.hasBag, true);
  assert.equal(inventory.capacity, 10);
  assert.deepEqual(inventory.items(), [Item.CAMPFIRE, Item.LONGSWORD, Item.TRAINING_DUMMY]);
  assert.equal(inventory.weight(), 23);
  assert.equal(createStartingInventory(null).weight(), 20);
});

test('fogueira, arma e boneco ocupam os três primeiros atalhos', () => {
  assert.deepEqual(startingShortcuts(Item.LONGBOW), [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY]);
  assert.deepEqual(startingShortcuts(null), [Item.CAMPFIRE, Item.TRAINING_DUMMY]);
  assert.equal(CURRENT_KIT, KitEdition.ARROWS);
});

test('grantItem dá o item no primeiro atalho livre, sem duplicar', () => {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  const shortcuts = grantItem(inventory, [Item.CAMPFIRE, null, null, null, null], { item: Item.ARCANE_STAFF, count: 1, shortcut: Shortcut.ASSIGN });
  assert.deepEqual(shortcuts, [Item.CAMPFIRE, Item.ARCANE_STAFF, null, null, null]);
  assert.equal(grantItem(inventory, shortcuts, { item: Item.ARCANE_STAFF, count: 1, shortcut: Shortcut.ASSIGN }), shortcuts);
  assert.equal(inventory.count(Item.ARCANE_STAFF), 1);
});

test('sem atalho livre o item fica só no inventário; sem espaço, não é dado', () => {
  const busy = [Item.CAMPFIRE, Item.STONE, Item.DIRT, Item.SAND, Item.SNOW];
  const roomy = new Inventory({ hasBag: true });
  assert.deepEqual(grantItem(roomy, busy, { item: Item.LONGBOW, count: 1, shortcut: Shortcut.ASSIGN }), busy);
  assert.equal(roomy.count(Item.LONGBOW), 1);
  const full = new Inventory();
  [Item.STONE, Item.DIRT, Item.SAND, Item.SNOW, Item.ICE].forEach((item) => full.add(item, 32));
  assert.deepEqual(grantItem(full, busy, { item: Item.LONGSWORD, count: 1, shortcut: Shortcut.ASSIGN }), busy);
  assert.equal(full.count(Item.LONGSWORD), 0);
});

function savedKit(kit, slots, hotbar) {
  return { kit, inventory: { hasBag: true, slots: [...slots, ...Array(10 - slots.length).fill(null)] }, hotbar, stashes: [] };
}

test('saves antigos recebem só o que falta do kit atual', () => {
  const campfire = { item: Item.CAMPFIRE, count: 1 };
  const fromFirst = openingKit(savedKit(KitEdition.CAMPFIRE_ONLY, [campfire], [Item.CAMPFIRE, null, null, null, null]), Item.LONGBOW);
  assert.deepEqual(fromFirst.inventory.items(), [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, Item.ARROWS]);
  assert.equal(fromFirst.inventory.count(Item.ARROWS), 20);
  assert.deepEqual(fromFirst.shortcuts, [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, null, null]);
  const bow = { item: Item.LONGBOW, count: 1 };
  const fromSecond = openingKit(savedKit(KitEdition.CLASS_WEAPON, [campfire, bow], [Item.CAMPFIRE, Item.LONGBOW, null, null, null]), Item.LONGBOW);
  assert.deepEqual(fromSecond.inventory.items(), [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, Item.ARROWS]);
  const current = openingKit(savedKit(CURRENT_KIT, [campfire], [Item.CAMPFIRE, null, null, null, null]), Item.LONGBOW);
  assert.deepEqual(current.inventory.items(), [Item.CAMPFIRE]);
});

test('o Patrulheiro começa com 20 flechas, que não ocupam atalho; as outras classes, sem flechas', () => {
  const ranger = createStartingInventory(Item.LONGBOW);
  assert.equal(ranger.count(Item.ARROWS), 20);
  assert.deepEqual(startingShortcuts(Item.LONGBOW), [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY]);
  assert.equal(createStartingInventory(Item.LONGSWORD).count(Item.ARROWS), 0);
});
