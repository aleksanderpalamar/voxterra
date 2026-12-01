import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DROP_SETTINGS, DroppedItems } from '../src/inventory/droppedItems.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

const flatGround = (x, y) => y <= 29;

function settle(items, seconds) {
  for (let t = 0; t < seconds; t += 0.05) items.update(0.05, flatGround);
}

test('itens soltos somem depois de 5 minutos', () => {
  assert.equal(DROP_SETTINGS.lifetime, 300);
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

test('take passa o item para o inventário e o tira do chão', () => {
  const items = new DroppedItems();
  const inventory = new Inventory();
  items.drop(Item.STONE, 3, { x: 0.5, y: 30.25, z: 0.5 });
  assert.equal(items.take(items.list[0], inventory, 10), 3);
  assert.equal(inventory.count(Item.STONE), 3);
  assert.equal(items.list.length, 0);
});

test('take pega só o que couber em espaço e peso; o resto fica no chão', () => {
  const items = new DroppedItems();
  items.drop(Item.STONE, 20, { x: 0.5, y: 30.25, z: 0.5 });
  const weak = new Inventory();
  assert.equal(items.take(items.list[0], weak, 3), 15);
  assert.equal(items.list[0].count, 5);
});

test('queda longa não atravessa o chão, mesmo andando vários blocos por quadro', () => {
  const items = new DroppedItems();
  items.drop(Item.STONE, 1, { x: 0.5, y: 30, z: 0.5 });
  for (let t = 0; t < 4; t += 0.05) items.update(0.05, (x, y) => y <= 0);
  assert.ok(Math.abs(items.list[0].position.y - (1 + DROP_SETTINGS.hover)) < 1e-9);
});

test('item cai sobre uma plataforma de um bloco em vez de passar por ela', () => {
  const items = new DroppedItems();
  items.drop(Item.STONE, 1, { x: 0.5, y: 40, z: 0.5 });
  for (let t = 0; t < 4; t += 0.05) items.update(0.05, (x, y) => y === 10);
  assert.equal(items.list.length, 1);
  assert.ok(Math.abs(items.list[0].position.y - (11 + DROP_SETTINGS.hover)) < 1e-9);
});
