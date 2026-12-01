import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeHotbar, inventoryNoticeText } from '../src/hud/hotbarDisplay.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { Hotbar } from '../src/hotbar/hotbar.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

function inventoryWith(stacks, hasBag = false) {
  const inventory = new Inventory({ hasBag });
  stacks.forEach(([item, count]) => inventory.add(item, count));
  return inventory;
}

test('cada atalho mostra tecla, item, quantidade e seleção', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE, Item.STONE]);
  hotbar.select(1);
  const view = describeHotbar(hotbar, inventoryWith([[Item.STONE, 40]]), 12);
  assert.deepEqual(view.slots[0], { key: '1', item: Item.CAMPFIRE, name: 'Campfire', count: 0, selected: false });
  assert.deepEqual(view.slots[1], { key: '2', item: Item.STONE, name: 'Stone', count: 40, selected: true });
  assert.deepEqual(view.slots[4], { key: '5', item: null, name: 'Vazio', count: 0, selected: false });
  assert.equal(view.selectedName, 'Stone (40)');
});

test('atalho vazio ou sem itens mostra o nome com o motivo', () => {
  const hotbar = new Hotbar([Item.CAMPFIRE]);
  assert.equal(describeHotbar(hotbar, new Inventory(), 12).selectedName, 'Campfire (0)');
  hotbar.select(2);
  assert.equal(describeHotbar(hotbar, new Inventory(), 12).selectedName, 'Atalho vazio · I para atribuir');
});

test('a carga compara o peso com FOR × 15 e destaca a sobrecarga', () => {
  const hotbar = new Hotbar();
  assert.deepEqual(describeHotbar(hotbar, inventoryWith([[Item.CAMPFIRE, 1]], true), 12).load, { text: 'Carga 10/180 lb', heavy: false });
  assert.deepEqual(describeHotbar(hotbar, inventoryWith([[Item.STONE, 32]]), 10).load, { text: 'Carga 192/150 lb · sobrecarregado', heavy: true });
});

test('cada aviso de inventário tem um texto', () => {
  for (const notice of Object.values(InventoryNotice)) assert.equal(typeof inventoryNoticeText(notice), 'string');
  assert.equal(inventoryNoticeText(InventoryNotice.NO_SPACE), 'Inventário cheio');
});
