import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { LightClass } from '../src/lighting/lightClass.js';
import { GLOSS_SHIFT, Gloss, glossOf } from '../src/lighting/surfaceGloss.js';
import { PALETTE_STRIDE, createVoxelPalette } from '../src/lighting/voxelPalette.js';

test('gelo é espelhado, neve é levemente brilhante e o resto é fosco', () => {
  assert.equal(glossOf(BlockType.ICE), Gloss.ICE);
  assert.equal(glossOf(BlockType.SNOW), Gloss.SNOW);
  [BlockType.STONE, BlockType.GRASS, BlockType.SAND, BlockType.WATER, BlockType.AIR, BlockType.OAK_LEAVES]
    .forEach((block) => assert.equal(glossOf(block), Gloss.MATTE, `bloco ${block}`));
});

test('a paleta guarda o brilho nos bits altos do quarto canal, sem mexer na classe de luz', () => {
  const palette = createVoxelPalette(() => [0, 0, 0]);
  const tag = (block) => palette[block * PALETTE_STRIDE + 3];
  assert.equal(tag(BlockType.ICE) & 15, LightClass.OPAQUE);
  assert.equal(tag(BlockType.ICE) >> GLOSS_SHIFT, Gloss.ICE);
  assert.equal(tag(BlockType.SNOW) >> GLOSS_SHIFT, Gloss.SNOW);
  assert.equal(tag(BlockType.STONE), LightClass.OPAQUE, 'blocos foscos ficam como antes');
  assert.equal(tag(BlockType.WATER), LightClass.WATER);
  Object.values(LightClass).forEach((kind) => assert.ok(kind < 1 << GLOSS_SHIFT, 'as classes cabem nos bits baixos'));
});
