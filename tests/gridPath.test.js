import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findGridPath, straighten } from '../src/settlement/gridPath.js';

const AREA = Object.freeze({ minX: 0, minZ: 0, maxX: 10, maxZ: 10 });
const wall = (x, z) => !(x === 5 && z <= 7);

test('o caminho contorna a parede pelo lado aberto, sem pisar nela', () => {
  const cells = findGridPath({ x: 1, z: 2 }, { x: 9, z: 2 }, AREA, wall);
  assert.ok(cells.every(({ x, z }) => wall(x, z)));
  assert.ok(cells.some(({ z }) => z >= 8), 'passa pela ponta da parede');
  assert.deepEqual(cells.at(-1), { x: 9, z: 2 });
});

test('sem passagem não há caminho', () => {
  assert.equal(findGridPath({ x: 1, z: 2 }, { x: 9, z: 2 }, AREA, (x) => x !== 5), null);
});

test('em campo aberto o caminho vira uma reta só; com parede, poucas quinas', () => {
  const open = straighten(findGridPath({ x: 1, z: 1 }, { x: 8, z: 6 }, AREA, () => true), () => true);
  assert.deepEqual(open, [{ x: 8.5, z: 6.5 }]);
  const around = straighten(findGridPath({ x: 1, z: 2 }, { x: 9, z: 2 }, AREA, wall), wall);
  assert.ok(around.length >= 2 && around.length <= 4);
  assert.deepEqual(around.at(-1), { x: 9.5, z: 2.5 });
});
