import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CollectResult, collectFromBlock } from '../src/inventory/collect.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';

test('recolhe o item do bloco quando cabe no espaço e no peso', () => {
  const inventory = new Inventory();
  assert.equal(collectFromBlock(inventory, BlockType.STONE, 10), CollectResult.COLLECTED);
  assert.equal(inventory.count(Item.STONE), 1);
});

test('blocos sem item quebram sem recolher nada', () => {
  const inventory = new Inventory();
  assert.equal(collectFromBlock(inventory, BlockType.SPRUCE_LEAVES, 10), CollectResult.NOTHING);
  assert.equal(inventory.weight(), 0);
});

test('sem espaço livre, recusa recolher', () => {
  const inventory = new Inventory();
  [Item.DIRT, Item.SAND, Item.SNOW, Item.ICE, Item.CACTUS].forEach((item) => inventory.add(item, 32));
  assert.equal(collectFromBlock(inventory, BlockType.STONE, 20), CollectResult.NO_SPACE);
});

test('acima de FOR × 30 não consegue carregar mais', () => {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.STONE, 48);
  inventory.add(Item.OAK_LEAVES, 4);
  assert.equal(collectFromBlock(inventory, BlockType.STONE, 10), CollectResult.TOO_HEAVY);
  assert.equal(collectFromBlock(inventory, BlockType.OAK_WOOD, 10), CollectResult.COLLECTED);
});
