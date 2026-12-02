import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aimPoint, launchPath } from '../src/combat/launchPath.js';

const WALL_AT_X10 = (x) => x === 10;
const EYE = Object.freeze({ x: 0.5, y: 1.6, z: 0.5 });
const LOOK = Object.freeze({ x: 1, y: 0, z: 0 });

test('o ponto da mira é onde o olhar encontra o primeiro bloco, ou o alcance máximo', () => {
  const point = aimPoint(EYE, LOOK, 40, WALL_AT_X10);
  assert.ok(Math.abs(point.x - 10.05) < 1e-9);
  assert.equal(point.y, 1.6);
  assert.equal(aimPoint(EYE, LOOK, 20, () => false).x, 20.5);
});

test('o projétil sai da ponta da arma e vai em direção ao ponto da mira', () => {
  const muzzle = { x: 0.9, y: 1.3, z: 0.9 };
  const { origin, direction } = launchPath({ eye: EYE, look: LOOK, muzzle, maxDistance: 40, isSolidAt: WALL_AT_X10 });
  assert.deepEqual(origin, muzzle);
  const scale = (10.05 - 0.9) / direction.x;
  assert.ok(Math.abs(muzzle.y + direction.y * scale - 1.6) < 1e-9, 'chega na altura da mira');
  assert.ok(Math.abs(muzzle.z + direction.z * scale - 0.5) < 1e-9, 'chega no centro da mira');
  assert.ok(Math.abs(Math.hypot(direction.x, direction.y, direction.z) - 1) < 1e-9);
});

test('sem a ponta da arma visível, sai um pouco à frente do olho', () => {
  const { origin, direction } = launchPath({ eye: EYE, look: LOOK, muzzle: null, maxDistance: 40, isSolidAt: WALL_AT_X10 });
  assert.deepEqual(origin, { x: 0.9, y: 1.6, z: 0.5 });
  assert.deepEqual(direction, LOOK);
});
