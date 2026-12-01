import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Tile, createTileUvLookup, tileFor } from '../src/render/blockTiles.js';
import { FaceDirection } from '../src/render/faceDefinitions.js';
import { BlockType } from '../src/world/blockTypes.js';

test('grama usa texturas diferentes para topo, lados e fundo', () => {
  assert.equal(tileFor(BlockType.GRASS, FaceDirection.TOP), Tile.GRASS_TOP);
  assert.equal(tileFor(BlockType.GRASS, FaceDirection.LEFT), Tile.GRASS_SIDE);
  assert.equal(tileFor(BlockType.GRASS, FaceDirection.BOTTOM), Tile.DIRT);
});

test('tronco mostra anéis no topo e casca nos lados', () => {
  assert.equal(tileFor(BlockType.OAK_WOOD, FaceDirection.TOP), Tile.OAK_WOOD_TOP);
  assert.equal(tileFor(BlockType.OAK_WOOD, FaceDirection.FRONT), Tile.OAK_WOOD_SIDE);
});

test('lookup reutiliza o mesmo retângulo para o mesmo tile', () => {
  const lookup = createTileUvLookup();
  assert.equal(lookup(BlockType.DIRT, FaceDirection.TOP), lookup(BlockType.DIRT, FaceDirection.LEFT));
});

test('areia e neve usam o mesmo tile em todas as faces', () => {
  [FaceDirection.TOP, FaceDirection.BOTTOM, FaceDirection.LEFT].forEach((direction) => {
    assert.equal(tileFor(BlockType.SAND, direction), Tile.SAND);
    assert.equal(tileFor(BlockType.SNOW, direction), Tile.SNOW);
  });
});

test('água usa o tile de água em todas as faces', () => {
  [FaceDirection.TOP, FaceDirection.FRONT].forEach((direction) => assert.equal(tileFor(BlockType.WATER, direction), Tile.WATER));
});

test('folhas persistentes usam a mesma textura das folhas comuns', () => {
  assert.equal(tileFor(BlockType.PERSISTENT_LEAVES, FaceDirection.TOP), Tile.OAK_LEAVES);
});

test('cada madeira tem casca na lateral e anéis no topo próprios', () => {
  const logs = [
    [BlockType.SPRUCE_WOOD, Tile.SPRUCE_WOOD_SIDE, Tile.SPRUCE_WOOD_TOP],
    [BlockType.ACACIA_WOOD, Tile.ACACIA_WOOD_SIDE, Tile.ACACIA_WOOD_TOP],
    [BlockType.JUNGLE_WOOD, Tile.JUNGLE_WOOD_SIDE, Tile.JUNGLE_WOOD_TOP],
  ];
  logs.forEach(([block, side, top]) => {
    assert.equal(tileFor(block, FaceDirection.LEFT), side);
    assert.equal(tileFor(block, FaceDirection.TOP), top);
    assert.equal(tileFor(block, FaceDirection.BOTTOM), top);
  });
});

test('folhas de acácia e tropicais têm tiles próprios', () => {
  assert.equal(tileFor(BlockType.ACACIA_LEAVES, FaceDirection.TOP), Tile.ACACIA_LEAVES);
  assert.equal(tileFor(BlockType.ACACIA_LEAVES, FaceDirection.LEFT), Tile.ACACIA_LEAVES);
  assert.equal(tileFor(BlockType.JUNGLE_LEAVES, FaceDirection.BOTTOM), Tile.JUNGLE_LEAVES);
  assert.equal(tileFor(BlockType.JUNGLE_LEAVES, FaceDirection.FRONT), Tile.JUNGLE_LEAVES);
});

test('a fogueira tem chamas no topo, lenha nos lados e cinzas embaixo', () => {
  assert.equal(tileFor(BlockType.CAMPFIRE, FaceDirection.TOP), Tile.CAMPFIRE_TOP);
  assert.equal(tileFor(BlockType.CAMPFIRE, FaceDirection.FRONT), Tile.CAMPFIRE_SIDE);
  assert.equal(tileFor(BlockType.CAMPFIRE, FaceDirection.BOTTOM), Tile.CAMPFIRE_BOTTOM);
  assert.equal(tileFor(BlockType.TRAINING_DUMMY, FaceDirection.TOP), Tile.DUMMY_TOP);
  assert.equal(tileFor(BlockType.TRAINING_DUMMY, FaceDirection.LEFT), Tile.DUMMY_SIDE);
  assert.equal(tileFor(BlockType.TRAINING_DUMMY, FaceDirection.BOTTOM), Tile.DUMMY_BOTTOM);
});
