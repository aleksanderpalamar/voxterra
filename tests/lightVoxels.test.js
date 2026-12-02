import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { CHUNK_SIZE, chunkBlockIndex, chunkVolume } from '../src/world/chunkLayout.js';
import { LightClass, lightClassOf } from '../src/lighting/lightClass.js';
import { averageLinearColor, blockAlbedo, srgbToLinear } from '../src/lighting/albedo.js';
import { PALETTE_STRIDE, createVoxelPalette } from '../src/lighting/voxelPalette.js';
import { VOXEL_STRIDE, encodeChunkVoxels } from '../src/lighting/chunkVoxels.js';

const HEIGHT = 4;

test('lightClassOf separa ar, blocos opacos, folhagem, água e a fogueira', () => {
  assert.equal(lightClassOf(BlockType.AIR), LightClass.EMPTY);
  assert.equal(lightClassOf(BlockType.STONE), LightClass.OPAQUE);
  assert.equal(lightClassOf(BlockType.PLANKS), LightClass.OPAQUE);
  assert.equal(lightClassOf(BlockType.OAK_LEAVES), LightClass.FOLIAGE);
  assert.equal(lightClassOf(BlockType.PERSISTENT_LEAVES), LightClass.FOLIAGE);
  assert.equal(lightClassOf(BlockType.WATER), LightClass.WATER);
  assert.equal(lightClassOf(BlockType.CAMPFIRE), LightClass.EMISSIVE);
});

test('srgbToLinear segue a curva sRGB nos extremos e no meio', () => {
  assert.equal(srgbToLinear(0), 0);
  assert.equal(srgbToLinear(255), 1);
  assert.ok(Math.abs(srgbToLinear(188) - 0.5029) < 1e-3);
});

test('averageLinearColor ignora pixels transparentes e mede a cor em espaço linear', () => {
  const pixels = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 90, 90, 90, 0]);
  const [red, green, blue] = averageLinearColor(pixels);
  assert.equal(red, 0.5);
  assert.equal(green, 0.5);
  assert.equal(blue, 0.5);
});

test('averageLinearColor devolve preto para um tile todo transparente', () => {
  assert.deepEqual(averageLinearColor(new Uint8ClampedArray([10, 20, 30, 0])), [0, 0, 0]);
});

test('blockAlbedo pondera as laterais mais que o topo e a base', () => {
  const colors = { top: [1, 1, 1], side: [0, 0, 0], bottom: [0, 0, 0] };
  const albedo = blockAlbedo((face) => colors[face]);
  assert.ok(Math.abs(albedo[0] - 1 / 6) < 1e-9);
});

test('createVoxelPalette grava o albedo em bytes e a classe de luz no quarto canal', () => {
  const palette = createVoxelPalette((type) => (type === BlockType.SAND ? [1, 0.5, 0] : [0, 0, 0]));
  const sand = BlockType.SAND * PALETTE_STRIDE;
  assert.deepEqual([...palette.subarray(sand, sand + 4)], [255, 128, 0, LightClass.OPAQUE]);
  const water = BlockType.WATER * PALETTE_STRIDE;
  assert.equal(palette[water + 3], LightClass.WATER);
  assert.equal(palette[3], LightClass.EMPTY);
});

test('encodeChunkVoxels escreve na ordem da textura 3D: x, depois y, depois z', () => {
  const blocks = new Uint8Array(chunkVolume(HEIGHT));
  blocks[chunkBlockIndex(3, 2, 5)] = BlockType.STONE;
  const palette = createVoxelPalette(() => [0.2, 0.4, 0.6]);
  const out = new Uint8Array(chunkVolume(HEIGHT) * VOXEL_STRIDE);
  encodeChunkVoxels(blocks, HEIGHT, palette, out);
  const index = (3 + CHUNK_SIZE * (2 + HEIGHT * 5)) * VOXEL_STRIDE;
  assert.deepEqual([...out.subarray(index, index + 4)], [51, 102, 153, LightClass.OPAQUE]);
  assert.equal(out[VOXEL_STRIDE + 3], LightClass.EMPTY);
});

test('encodeChunkVoxels sem chunk limpa a fatia inteira', () => {
  const out = new Uint8Array(chunkVolume(HEIGHT) * VOXEL_STRIDE).fill(7);
  encodeChunkVoxels(null, HEIGHT, createVoxelPalette(() => [1, 1, 1]), out);
  assert.ok(out.every((value) => value === 0));
});
