import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DROP_SETTINGS, DroppedItems } from '../src/inventory/droppedItems.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

const flatGround = (x, y) => y <= 29;

function settle(items, seconds) {
  for (let t = 0; t < seconds; t += 0.05) items.update(0.05, flatGround);
}

test('regras: somem em 5 min, só podem ser pegos após 2 s e a até 1,5 bloco', () => {
  assert.equal(DROP_SETTINGS.lifetime, 300);
  assert.equal(DROP_SETTINGS.pickupDelay, 2);
  assert.equal(DROP_SETTINGS.pickupRadius, 1.5);
});

test('item solto cai até pousar sobre o chão, flutuando um pouco acima', () => {
  const items = new DroppedItems();
  items.drop(Item.STONE, 3, { x: 2.5, y: 34, z: 2.5 });
  settle(items, 2);
  const [dropped] = items.list;
  assert.equal(dropped.count, 3);
  assert.ok(Math.abs(dropped.position.y - (30 + DROP_SETTINGS.hover)) < 1e-9);
});

test('itens somem depois do tempo de vida', () => {
  const items = new DroppedItems();
  items.drop(Item.DIRT, 1, { x: 0.5, y: 30.25, z: 0.5 });
  settle(items, 299);
  assert.equal(items.list.length, 1);
  settle(items, 2);
  assert.equal(items.list.length, 0);
});

test('perto o bastante e depois do atraso, o item vai para o inventário', () => {
  const items = new DroppedItems();
  const inventory = new Inventory();
  items.drop(Item.STONE, 3, { x: 0.5, y: 30.25, z: 0.5 });
  assert.equal(items.collect({ x: 1, y: 30, z: 1 }, inventory, 10), 0);
  settle(items, 2.1);
  assert.equal(items.collect({ x: 5, y: 30, z: 5 }, inventory, 10), 0);
  assert.equal(items.collect({ x: 1, y: 30, z: 1 }, inventory, 10), 3);
  assert.equal(inventory.count(Item.STONE), 3);
  assert.equal(items.list.length, 0);
});

test('pega só o que couber em espaço e peso; o resto fica no chão', () => {
  const items = new DroppedItems();
  items.drop(Item.STONE, 20, { x: 0.5, y: 30.25, z: 0.5 });
  settle(items, 2.1);
  const weak = new Inventory();
  assert.equal(items.collect({ x: 0.5, y: 30, z: 0.5 }, weak, 3), 15);
  assert.equal(items.list[0].count, 5);
});
