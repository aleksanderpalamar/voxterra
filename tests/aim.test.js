import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aimAt } from '../src/inventory/aim.js';

const EYE = Object.freeze({ x: 0, y: 1.6, z: 0 });
const NORTH = Object.freeze({ x: 0, y: 0, z: -1 });

function target(name, z, { y = 1.6, x = 0, radius = 0.3 } = {}) {
  return { center: { x, y, z }, radius, value: name };
}

test('acerta o alvo na linha da mira e informa a distância', () => {
  const hit = aimAt([target('a', -3)], EYE, NORTH, 6);
  assert.equal(hit.value, 'a');
  assert.ok(Math.abs(hit.distance - 2.7) < 1e-9);
});

test('ignora alvos fora da linha, atrás, ou além do alcance', () => {
  assert.equal(aimAt([target('lado', -3, { x: 1 })], EYE, NORTH, 6), null);
  assert.equal(aimAt([target('atrás', 3)], EYE, NORTH, 6), null);
  assert.equal(aimAt([target('longe', -9)], EYE, NORTH, 6), null);
});

test('escolhe o alvo mais próximo quando vários estão na linha', () => {
  assert.equal(aimAt([target('longe', -5), target('perto', -2)], EYE, NORTH, 6).value, 'perto');
});

test('um bloco mais perto que o alvo bloqueia a mira', () => {
  assert.equal(aimAt([target('a', -3)], EYE, NORTH, 2.5), null);
});
