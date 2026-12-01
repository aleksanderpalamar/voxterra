import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeInventory } from '../src/hud/inventoryDisplay.js';
import { Hotbar } from '../src/hotbar/hotbar.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

function setup() {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  inventory.add(Item.STONE, 3);
  return { inventory, hotbar: new Hotbar([Item.CAMPFIRE]) };
}

test('lista os espaços com nome, quantidade, peso e atalho', () => {
  const { inventory, hotbar } = setup();
  const view = describeInventory({ inventory, hotbar, strength: 12, selectedSlot: 1 });
  assert.equal(view.slots.length, 10);
  assert.deepEqual(view.slots[0], { index: 0, item: Item.CAMPFIRE, name: 'Campfire', count: 1, weight: '5 lb', shortcut: '1', selected: false });
  assert.deepEqual(view.slots[1], { index: 1, item: Item.STONE, name: 'Stone', count: 3, weight: '18 lb', shortcut: null, selected: true });
  assert.deepEqual(view.slots[2], { index: 2, item: null, name: 'Vazio', count: 0, weight: '', shortcut: null, selected: false });
});

test('mostra a bolsa, a capacidade e a carga', () => {
  const { inventory, hotbar } = setup();
  const view = describeInventory({ inventory, hotbar, strength: 12, selectedSlot: null });
  assert.equal(view.bag, 'Backpack equipada · 10 espaços');
  assert.equal(view.load, 'Carga 28/180 lb (máximo 360 lb)');
  assert.equal(view.canAssign, false);
  const noBag = describeInventory({ inventory: new Inventory(), hotbar, strength: 12, selectedSlot: null });
  assert.equal(noBag.bag, 'Sem bolsa · 5 espaços');
});

test('os botões de atalho mostram o item de cada atalho e se dá para atribuir', () => {
  const { inventory, hotbar } = setup();
  const view = describeInventory({ inventory, hotbar, strength: 12, selectedSlot: 1 });
  assert.deepEqual(view.shortcuts.map(({ key, name }) => `${key}:${name}`), ['1:Campfire', '2:—', '3:—', '4:—', '5:—']);
  assert.equal(view.canAssign, true);
});

test('espaço vazio selecionado não pode virar atalho', () => {
  const { inventory, hotbar } = setup();
  assert.equal(describeInventory({ inventory, hotbar, strength: 12, selectedSlot: 5 }).canAssign, false);
});
