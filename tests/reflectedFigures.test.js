import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_REFLECTED_FIGURES, MAX_REFLECTED_PARTS, PART_STRIDE, createFigureTable, nearestFirst, packFigures,
} from '../src/lighting/reflectedFigures.js';

const IDENTITY = Object.freeze([1, 0, 0, -5, 0, 1, 0, -6, 0, 0, 1, -7]);

function part(albedo, glow = 0) {
  return { inverse: IDENTITY, half: [0.2, 0.3, 0.1], albedo, glow };
}

function figure(x, parts) {
  return { anchor: { x, y: 0, z: 0 }, min: [x - 1, 0, -1], max: [x + 1, 2, 1], parts };
}

test('cada parte do corpo vira uma linha: matriz inversa, meia medida e cor', () => {
  const table = createFigureTable();
  const ranges = packFigures([figure(0, [part([0.5, 0.25, 0.125], 1)])], table);
  assert.deepEqual([...table.subarray(0, 12)], IDENTITY);
  assert.deepEqual([...table.subarray(12, 15)].map((v) => Math.round(v * 10) / 10), [0.2, 0.3, 0.1]);
  assert.deepEqual([...table.subarray(16, PART_STRIDE)], [0.5, 0.25, 0.125, 1]);
  assert.deepEqual(ranges, [{ start: 0, count: 1, min: [-1, 0, -1], max: [1, 2, 1] }]);
});

test('as figuras seguem em sequência, cada uma com o seu intervalo de partes', () => {
  const table = createFigureTable();
  const ranges = packFigures([figure(0, [part([1, 0, 0]), part([0, 1, 0])]), figure(4, [part([0, 0, 1])])], table);
  assert.deepEqual(ranges.map(({ start, count }) => [start, count]), [[0, 2], [2, 1]]);
  assert.deepEqual([...table.subarray(2 * PART_STRIDE + 16, 2 * PART_STRIDE + 19)], [0, 0, 1]);
});

test('figuras sem partes ficam de fora e uma figura nunca entra pela metade', () => {
  const table = createFigureTable();
  const big = Array.from({ length: MAX_REFLECTED_PARTS - 1 }, () => part([1, 1, 1]));
  const ranges = packFigures([figure(0, []), figure(1, big), figure(2, [part([1, 1, 1]), part([1, 1, 1])])], table);
  assert.deepEqual(ranges.map(({ count }) => count), [MAX_REFLECTED_PARTS - 1]);
});

test('o número de figuras refletidas tem teto', () => {
  const crowd = Array.from({ length: MAX_REFLECTED_FIGURES + 5 }, (_, index) => figure(index, [part([1, 1, 1])]));
  assert.equal(packFigures(crowd, createFigureTable()).length, MAX_REFLECTED_FIGURES);
});

test('as figuras mais perto do jogador têm prioridade', () => {
  const ordered = nearestFirst([figure(9, []), figure(1, []), figure(-4, [])], { x: 0, z: 0 });
  assert.deepEqual(ordered.map(({ anchor }) => anchor.x), [1, -4, 9]);
});
