import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOTBAR_SIZE, Hotbar } from '../src/hotbar/hotbar.js';
import { Item } from '../src/inventory/items.js';
import { hotbarSlotFromKey } from '../src/input/keyBindings.js';

test('a hotbar tem 5 atalhos e começa no primeiro', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE]);
  assert.equal(HOTBAR_SIZE, 5);
  assert.equal(hotbar.size, 5);
  assert.equal(hotbar.selectedItem, Item.CAMPFIRE);
  assert.deepEqual(hotbar.snapshot(), [Item.CAMPFIRE, null, null, null, null]);
});

test('assign aponta um atalho para um item sem duplicar o mesmo item em dois atalhos', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE]);
  const events = [];
  hotbar.onChange(() => events.push(hotbar.snapshot()));
  hotbar.assign(2, Item.STONE);
  hotbar.assign(4, Item.CAMPFIRE);
  assert.deepEqual(hotbar.snapshot(), [null, null, Item.STONE, null, Item.CAMPFIRE]);
  assert.equal(events.length, 2);
  assert.equal(hotbar.assign(7, Item.DIRT), false);
});

test('select aceita índices válidos e notifica', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE, Item.STONE]);
  const events = [];
  hotbar.onChange((index, item) => events.push([index, item]));
  assert.equal(hotbar.select(1), true);
  assert.equal(hotbar.selectedItem, Item.STONE);
  assert.deepEqual(events, [[1, Item.STONE]]);
  assert.equal(hotbar.select(5), false);
});

test('cycle percorre os 5 atalhos de forma circular, inclusive vazios', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE]);
  hotbar.cycle(-1);
  assert.equal(hotbar.selectedIndex, 4);
  assert.equal(hotbar.selectedItem, null);
  hotbar.cycle(1);
  assert.equal(hotbar.selectedIndex, 0);
});

test('as teclas 1 a 5 escolhem os atalhos', () => {
  const hotbar = new Hotbar();
  for (let slot = 0; slot < 5; slot += 1) assert.equal(hotbarSlotFromKey(`Digit${slot + 1}`, hotbar.size), slot);
  assert.equal(hotbarSlotFromKey('Digit6', hotbar.size), null);
});

test('retain esvazia os atalhos cujos itens acabaram e avisa só se algo mudou', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE, Item.STONE, Item.DIRT]);
  let changes = 0;
  hotbar.onChange(() => { changes += 1; });
  hotbar.retain((item) => item !== Item.STONE);
  assert.deepEqual(hotbar.snapshot(), [Item.CAMPFIRE, null, Item.DIRT, null, null]);
  hotbar.retain((item) => item !== Item.STONE);
  assert.equal(changes, 1);
});
