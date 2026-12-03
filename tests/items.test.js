import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COIN_STACK, ITEMS, Item, MAX_STACK, itemForBlock } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';

test('pesos seguem a tabela aprovada, em libras', () => {
  const weights = Object.fromEntries(Object.values(ITEMS).map(({ id, weight }) => [id, weight]));
  assert.deepEqual(weights, {
    [Item.GRASS]: 4, [Item.DIRT]: 4, [Item.SAND]: 4, [Item.SNOW]: 4,
    [Item.STONE]: 6, [Item.ICE]: 3, [Item.CACTUS]: 2,
    [Item.OAK_WOOD]: 3, [Item.SPRUCE_WOOD]: 3, [Item.ACACIA_WOOD]: 3, [Item.JUNGLE_WOOD]: 3,
    [Item.OAK_LEAVES]: 0.5, [Item.CAMPFIRE]: 5, [Item.TRAINING_DUMMY]: 10, [Item.BAG]: 5,
    [Item.ARCANE_STAFF]: 4, [Item.DRUIDIC_STAFF]: 4, [Item.LONGBOW]: 2, [Item.LONGSWORD]: 3, [Item.BATTLEAXE]: 4, [Item.ARROWS]: 0.05,
    [Item.PLANKS]: 2, [Item.COBBLESTONE]: 6, [Item.THATCH]: 1, [Item.MUD_BRICK]: 5, [Item.HIDE]: 1,
    [Item.BED]: 20, [Item.CHEST]: 25, [Item.TABLE]: 15, [Item.BENCH]: 8, [Item.WORKBENCH]: 25, [Item.WHEAT]: 1,
    [Item.WOOL]: 1, [Item.MILK]: 2, [Item.EGG]: 0.1, [Item.SHEEP]: 1, [Item.COW]: 1, [Item.CHICKEN]: 1,
    [Item.COPPER_PIECE]: 0.02, [Item.SILVER_PIECE]: 0.02, [Item.GOLD_PIECE]: 0.02,
    [Item.AXE]: 3, [Item.PICKAXE]: 10, [Item.SHOVEL]: 5, [Item.STICK]: 0.25, [Item.LOOSE_STONE]: 1,
  });
});

test('moedas pesam 1/50 de libra, como no SRD, e empilham até 500', () => {
  for (const coin of [Item.COPPER_PIECE, Item.SILVER_PIECE, Item.GOLD_PIECE]) {
    assert.equal(ITEMS[coin].weight * 50, 1);
    assert.equal(ITEMS[coin].maxStack, COIN_STACK);
    assert.equal(ITEMS[coin].block, null);
  }
  assert.equal(COIN_STACK, 500);
});

test('blocos empilham até 32 por espaço; a bolsa não empilha', () => {
  assert.equal(MAX_STACK, 32);
  assert.equal(ITEMS[Item.STONE].maxStack, 32);
  assert.equal(ITEMS[Item.BAG].maxStack, 1);
});

test('as armas de classe não empilham e não colocam bloco', () => {
  for (const item of [Item.ARCANE_STAFF, Item.DRUIDIC_STAFF, Item.LONGBOW, Item.LONGSWORD, Item.BATTLEAXE]) {
    assert.equal(ITEMS[item].maxStack, 1, item);
    assert.equal(ITEMS[item].block, null, item);
  }
});

test('flechas empilham 20 por espaço e 20 pesam 1 lb, como no SRD', () => {
  assert.equal(ITEMS[Item.ARROWS].maxStack, 20);
  assert.ok(Math.abs(ITEMS[Item.ARROWS].weight * 20 - 1) < 1e-9);
  assert.equal(ITEMS[Item.ARROWS].block, null);
});

test('cada item de bloco coloca o bloco correspondente; a bolsa não coloca nada', () => {
  assert.equal(ITEMS[Item.OAK_LEAVES].block, BlockType.PERSISTENT_LEAVES);
  assert.equal(ITEMS[Item.CAMPFIRE].block, BlockType.CAMPFIRE);
  assert.equal(ITEMS[Item.BAG].block, null);
});

test('quebrar um bloco rende o item dele; folhas naturais e água não rendem nada', () => {
  assert.equal(itemForBlock(BlockType.STONE), Item.STONE);
  assert.equal(itemForBlock(BlockType.GRASS), Item.GRASS);
  assert.equal(itemForBlock(BlockType.SPRUCE_WOOD), Item.SPRUCE_WOOD);
  assert.equal(itemForBlock(BlockType.PERSISTENT_LEAVES), Item.OAK_LEAVES);
  assert.equal(itemForBlock(BlockType.CAMPFIRE), Item.CAMPFIRE);
  for (const block of [BlockType.OAK_LEAVES, BlockType.SPRUCE_LEAVES, BlockType.ACACIA_LEAVES, BlockType.JUNGLE_LEAVES, BlockType.WATER, BlockType.AIR]) {
    assert.equal(itemForBlock(block), null, String(block));
  }
});
