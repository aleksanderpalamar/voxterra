import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Gear } from '../src/appearance/classOutfits.js';
import { NO_EQUIPMENT, equippedGear, gearOfItem, sameEquipment } from '../src/appearance/weaponGear.js';
import { Item } from '../src/inventory/items.js';

test('cada arma de classe tem o seu equipamento visual; blocos não têm', () => {
  assert.equal(gearOfItem(Item.ARCANE_STAFF), Gear.STAFF);
  assert.equal(gearOfItem(Item.DRUIDIC_STAFF), Gear.GNARLED_STAFF);
  assert.equal(gearOfItem(Item.LONGBOW), Gear.BOW);
  assert.equal(gearOfItem(Item.LONGSWORD), Gear.SWORD);
  assert.equal(gearOfItem(Item.STONE), null);
});

test('a arma selecionada vai para a mão e as outras carregadas ficam guardadas', () => {
  assert.deepEqual(equippedGear({ held: Item.LONGSWORD, carried: [Item.CAMPFIRE, Item.LONGSWORD] }), { held: Gear.SWORD, stowed: [] });
  assert.deepEqual(equippedGear({ held: Item.CAMPFIRE, carried: [Item.CAMPFIRE, Item.LONGSWORD] }), { held: null, stowed: [Gear.SWORD] });
  assert.deepEqual(equippedGear({ held: null, carried: [Item.LONGBOW] }), { held: null, stowed: [Gear.BOW] });
  assert.deepEqual(equippedGear({ held: null, carried: [Item.STONE] }), NO_EQUIPMENT);
});

test('sameEquipment compara a mão e o que está guardado', () => {
  const sword = equippedGear({ held: Item.LONGSWORD, carried: [Item.LONGSWORD] });
  assert.equal(sameEquipment(sword, equippedGear({ held: Item.LONGSWORD, carried: [Item.LONGSWORD, Item.STONE] })), true);
  assert.equal(sameEquipment(sword, equippedGear({ held: null, carried: [Item.LONGSWORD] })), false);
  assert.equal(sameEquipment(NO_EQUIPMENT, equippedGear({ held: Item.STONE, carried: [Item.STONE] })), true);
});

test('o Battleaxe na mão vira o equipamento visual de machado', () => {
  assert.equal(gearOfItem(Item.BATTLEAXE), Gear.BATTLEAXE);
  assert.deepEqual(equippedGear({ held: Item.CAMPFIRE, carried: [Item.BATTLEAXE] }), { held: null, stowed: [Gear.BATTLEAXE] });
});
