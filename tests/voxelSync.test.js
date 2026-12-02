import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WINDOW_CHUNKS, slotOf, windowAround, windowContains } from '../src/lighting/voxelWindow.js';
import { VoxelSync } from '../src/lighting/voxelSync.js';

const keyOf = ({ chunkX, chunkZ }) => `${chunkX},${chunkZ}`;

test('windowAround centraliza a janela de 16 chunks no chunk do jogador', () => {
  const window = windowAround(0, 0);
  assert.deepEqual(window, { minChunkX: -8, minChunkZ: -8 });
  assert.equal(windowContains(window, -8, 7), true);
  assert.equal(windowContains(window, 8, 0), false);
  assert.equal(windowContains(window, 0, -9), false);
});

test('slotOf mapeia chunks de forma toroidal, inclusive coordenadas negativas', () => {
  assert.equal(slotOf(0), 0);
  assert.equal(slotOf(WINDOW_CHUNKS + 3), 3);
  assert.equal(slotOf(-1), WINDOW_CHUNKS - 1);
});

test('a primeira centralização pede todos os chunks da janela, do mais perto para o mais longe', () => {
  const sync = new VoxelSync();
  sync.recenter(0, 0);
  const uploads = sync.drain(Infinity);
  assert.equal(uploads.length, WINDOW_CHUNKS * WINDOW_CHUNKS);
  assert.deepEqual(uploads[0], { chunkX: 0, chunkZ: 0, slotX: 0, slotZ: 0 });
  const distance = ({ chunkX, chunkZ }) => Math.max(Math.abs(chunkX), Math.abs(chunkZ));
  assert.ok(distance(uploads.at(-1)) >= distance(uploads[1]));
});

test('drain respeita o orçamento por quadro e guarda o resto', () => {
  const sync = new VoxelSync();
  sync.recenter(0, 0);
  assert.equal(sync.drain(10).length, 10);
  assert.equal(sync.pendingCount, WINDOW_CHUNKS * WINDOW_CHUNKS - 10);
});

test('andar um chunk pede só a coluna de chunks que entrou na janela', () => {
  const sync = new VoxelSync();
  sync.recenter(0, 0);
  sync.drain(Infinity);
  sync.recenter(1, 0);
  const uploads = sync.drain(Infinity);
  assert.equal(uploads.length, WINDOW_CHUNKS);
  assert.ok(uploads.every(({ chunkX }) => chunkX === 8));
});

test('recentralizar no mesmo chunk não pede nada', () => {
  const sync = new VoxelSync();
  sync.recenter(2, 3);
  sync.drain(Infinity);
  sync.recenter(2, 3);
  assert.equal(sync.pendingCount, 0);
});

test('markChunk só pede chunks dentro da janela e não repete pedidos', () => {
  const sync = new VoxelSync();
  sync.recenter(0, 0);
  sync.drain(Infinity);
  sync.markChunk(3, -2);
  sync.markChunk(3, -2);
  sync.markChunk(40, 0);
  assert.deepEqual(sync.drain(Infinity).map(keyOf), ['3,-2']);
});

test('pedidos que saíram da janela são descartados ao drenar', () => {
  const sync = new VoxelSync();
  sync.recenter(0, 0);
  sync.recenter(100, 100);
  const uploads = sync.drain(Infinity);
  assert.ok(uploads.every(({ chunkX, chunkZ }) => chunkX >= 92 && chunkZ >= 92));
});

test('markChunk antes da primeira centralização é ignorado', () => {
  const sync = new VoxelSync();
  sync.markChunk(0, 0);
  assert.equal(sync.pendingCount, 0);
});
