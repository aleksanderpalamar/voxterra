import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classWeaponOf } from '../src/inventory/classWeapons.js';
import { Inventory } from '../src/inventory/inventory.js';
import { BACKGROUNDS, Background } from '../src/character/backgrounds.js';
import { CURRENT_KIT, KitEdition, Shortcut, createStartingInventory, grantItem, openingKit, startingShortcuts } from '../src/inventory/startingKit.js';
import { Item } from '../src/inventory/items.js';
import { Species } from '../src/character/species.js';

test('cada subclasse começa com a sua arma', () => {
  assert.equal(classWeaponOf({ species: Species.HUMAN, subclass: 'evoker' }), Item.ARCANE_STAFF);
  assert.equal(classWeaponOf({ species: Species.ELF, subclass: 'circle-of-the-land' }), Item.DRUIDIC_STAFF);
  assert.equal(classWeaponOf({ species: Species.ORC, subclass: 'hunter' }), Item.LONGBOW);
  assert.equal(classWeaponOf({ species: Species.HUMAN, subclass: 'champion' }), Item.LONGSWORD);
  assert.equal(classWeaponOf({ species: Species.HUMAN, subclass: 'desconhecida' }), null);
});

test('o Guerreiro anão troca a Longsword pelo Battleaxe; anões de outras classes mantêm a arma', () => {
  assert.equal(classWeaponOf({ species: Species.DWARF, subclass: 'champion' }), Item.BATTLEAXE);
  assert.equal(classWeaponOf({ species: Species.DWARF, subclass: 'evoker' }), Item.ARCANE_STAFF);
  assert.equal(classWeaponOf({ species: Species.DWARF, subclass: 'hunter' }), Item.LONGBOW);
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
  assert.equal(CURRENT_KIT, KitEdition.BACKGROUND_GOLD);
});

test('o personagem começa com o ouro do antecedente (SRD, equipamento A), sem atalho', () => {
  const inventory = createStartingInventory(Item.LONGSWORD, 14);
  assert.equal(inventory.count(Item.GOLD_PIECE), 14);
  assert.deepEqual(startingShortcuts(Item.LONGSWORD, 14), [Item.CAMPFIRE, Item.LONGSWORD, Item.TRAINING_DUMMY]);
  assert.deepEqual(Object.values(BACKGROUNDS).map((background) => [background.id, background.startingGold]), [
    [Background.ACOLYTE, 8], [Background.CRIMINAL, 16], [Background.SAGE, 8], [Background.SOLDIER, 14],
  ]);
});

test('um save anterior ao ouro recebe o ouro do antecedente uma única vez', () => {
  const saved = savedKit(KitEdition.DWARVEN_AXE, [{ item: Item.CAMPFIRE, count: 1 }], [Item.CAMPFIRE, null, null, null, null]);
  const opened = openingKit(saved, Item.LONGSWORD, 8);
  assert.equal(opened.inventory.count(Item.GOLD_PIECE), 8);
  assert.equal(opened.kit, KitEdition.BACKGROUND_GOLD);
  const again = openingKit({ ...saved, inventory: opened.inventory.snapshot(), kit: opened.kit }, Item.LONGSWORD, 8);
  assert.equal(again.inventory.count(Item.GOLD_PIECE), 8);
});

test('grantItem dá o item no primeiro atalho livre, sem duplicar', () => {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  const { shortcuts, granted } = grantItem(inventory, [Item.CAMPFIRE, null, null, null, null], { item: Item.ARCANE_STAFF, count: 1, shortcut: Shortcut.ASSIGN });
  assert.equal(granted, true);
  assert.deepEqual(shortcuts, [Item.CAMPFIRE, Item.ARCANE_STAFF, null, null, null]);
  assert.deepEqual(grantItem(inventory, shortcuts, { item: Item.ARCANE_STAFF, count: 1, shortcut: Shortcut.ASSIGN }), { shortcuts, granted: true });
  assert.equal(inventory.count(Item.ARCANE_STAFF), 1);
});

test('sem atalho livre o item fica só no inventário; sem espaço, não é dado', () => {
  const busy = [Item.CAMPFIRE, Item.STONE, Item.DIRT, Item.SAND, Item.SNOW];
  const roomy = new Inventory({ hasBag: true });
  assert.deepEqual(grantItem(roomy, busy, { item: Item.LONGBOW, count: 1, shortcut: Shortcut.ASSIGN }), { shortcuts: busy, granted: true });
  assert.equal(roomy.count(Item.LONGBOW), 1);
  const full = new Inventory();
  [Item.STONE, Item.DIRT, Item.SAND, Item.SNOW, Item.ICE].forEach((item) => full.add(item, 32));
  assert.deepEqual(grantItem(full, busy, { item: Item.LONGSWORD, count: 1, shortcut: Shortcut.ASSIGN }), { shortcuts: busy, granted: false });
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

test('com o inventário cheio, o kit não avança e tenta de novo no próximo carregamento', () => {
  const full = [Item.STONE, Item.DIRT, Item.SAND, Item.SNOW, Item.ICE].map((item) => ({ item, count: 32 }));
  const legacy = { kit: KitEdition.CAMPFIRE_ONLY, inventory: { hasBag: false, slots: full }, hotbar: [null, null, null, null, null], stashes: [] };
  const blocked = openingKit(legacy, Item.LONGBOW);
  assert.equal(blocked.kit, KitEdition.CAMPFIRE_ONLY);
  assert.equal(blocked.inventory.count(Item.LONGBOW), 0);
  const freed = { ...legacy, inventory: { hasBag: false, slots: [...full.slice(0, 2), null, null, null] } };
  const retried = openingKit(freed, Item.LONGBOW);
  assert.equal(retried.kit, CURRENT_KIT);
  assert.deepEqual(retried.inventory.items(), [Item.STONE, Item.DIRT, Item.LONGBOW, Item.TRAINING_DUMMY, Item.ARROWS]);
});

test('o kit avança até a última edição entregue por inteiro', () => {
  const almost = [Item.STONE, Item.DIRT, Item.SAND, Item.SNOW].map((item) => ({ item, count: 32 }));
  const legacy = { kit: KitEdition.CAMPFIRE_ONLY, inventory: { hasBag: false, slots: [...almost, null] }, hotbar: [null, null, null, null, null], stashes: [] };
  const opened = openingKit(legacy, Item.LONGBOW);
  assert.equal(opened.kit, KitEdition.CLASS_WEAPON);
  assert.equal(opened.inventory.count(Item.LONGBOW), 1);
  assert.equal(opened.inventory.count(Item.TRAINING_DUMMY), 0);
});

test('o Guerreiro anão de um save antigo troca a Longsword pelo Battleaxe, inclusive no atalho', () => {
  const slots = [{ item: Item.CAMPFIRE, count: 1 }, { item: Item.LONGSWORD, count: 1 }, { item: Item.TRAINING_DUMMY, count: 1 }];
  const saved = { kit: KitEdition.ARROWS, inventory: { hasBag: true, slots: [...slots, ...Array(7).fill(null)] }, hotbar: [Item.CAMPFIRE, Item.LONGSWORD, Item.TRAINING_DUMMY, null, null], stashes: [] };
  const opened = openingKit(saved, Item.BATTLEAXE);
  assert.equal(opened.inventory.count(Item.LONGSWORD), 0);
  assert.equal(opened.inventory.count(Item.BATTLEAXE), 1);
  assert.deepEqual(opened.shortcuts, [Item.CAMPFIRE, Item.BATTLEAXE, Item.TRAINING_DUMMY, null, null]);
  assert.equal(opened.kit, CURRENT_KIT);
});

test('sem a Longsword no inventário, o anão recebe o Battleaxe; outras classes não mudam', () => {
  const saved = { kit: KitEdition.ARROWS, inventory: { hasBag: true, slots: [{ item: Item.CAMPFIRE, count: 1 }, ...Array(9).fill(null)] }, hotbar: [Item.CAMPFIRE, null, null, null, null], stashes: [] };
  const dwarf = openingKit(saved, Item.BATTLEAXE);
  assert.equal(dwarf.inventory.count(Item.BATTLEAXE), 1);
  assert.deepEqual(dwarf.shortcuts, [Item.CAMPFIRE, Item.BATTLEAXE, null, null, null]);
  const human = openingKit(saved, Item.LONGSWORD);
  assert.deepEqual(human.inventory.items(), [Item.CAMPFIRE]);
  assert.equal(human.kit, CURRENT_KIT);
});

test('um anão novo já começa com o Battleaxe no atalho 2', () => {
  assert.deepEqual(startingShortcuts(Item.BATTLEAXE), [Item.CAMPFIRE, Item.BATTLEAXE, Item.TRAINING_DUMMY]);
});
