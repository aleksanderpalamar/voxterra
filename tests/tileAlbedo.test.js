import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { paintAllTiles } from '../src/render/tilePainters.js';
import { createTileAlbedo } from '../src/render/raytracing/tileAlbedo.js';

const albedoOf = createTileAlbedo(paintAllTiles());

test('createTileAlbedo dá a cada bloco a cor média das suas texturas', () => {
  const [red, green, blue] = albedoOf(BlockType.SAND);
  assert.ok(red > blue && green > blue);
  const leaves = albedoOf(BlockType.OAK_LEAVES);
  assert.ok(leaves[1] > leaves[0] && leaves[1] > leaves[2]);
});

test('createTileAlbedo mantém o albedo entre 0 e 1', () => {
  Object.values(BlockType).forEach((type) => {
    albedoOf(type).forEach((value) => assert.ok(value >= 0 && value <= 1));
  });
});

test('a neve reflete mais luz que a pedra', () => {
  const brightness = (color) => color.reduce((sum, value) => sum + value, 0);
  assert.ok(brightness(albedoOf(BlockType.SNOW)) > brightness(albedoOf(BlockType.STONE)));
});
