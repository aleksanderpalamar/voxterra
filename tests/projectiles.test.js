import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ImpactKind, Projectiles } from '../src/combat/projectiles.js';

const WALL_AT_X5 = (x) => x === 5;
const NOTHING = () => false;

function run(projectiles, isSolidAt, seconds, dt = 0.05) {
  const impacts = [];
  for (let t = 0; t < seconds; t += dt) projectiles.update(dt, isSolidAt, (impact) => impacts.push(impact));
  return impacts;
}

test('o projétil voa reto sem gravidade e para no primeiro bloco sólido', () => {
  const projectiles = new Projectiles();
  projectiles.launch({ origin: { x: 0.5, y: 0.5, z: 0.5 }, direction: { x: 1, y: 0, z: 0 }, speed: 20, gravity: 0, maxDistance: 100, payload: 'flecha' });
  const [impact] = run(projectiles, WALL_AT_X5, 1);
  assert.equal(impact.kind, ImpactKind.BLOCK);
  assert.deepEqual(impact.block, { x: 5, y: 0, z: 0 });
  assert.deepEqual(impact.normal, { x: -1, y: 0, z: 0 });
  assert.equal(impact.projectile.payload, 'flecha');
  assert.ok(Math.abs(impact.projectile.position.x - 5) < 1e-9);
  assert.equal(projectiles.list.length, 0);
});

test('a gravidade faz o projétil cair', () => {
  const projectiles = new Projectiles();
  projectiles.launch({ origin: { x: 0, y: 10, z: 0 }, direction: { x: 1, y: 0, z: 0 }, speed: 10, gravity: 10, maxDistance: 100, payload: null });
  run(projectiles, NOTHING, 0.5);
  assert.ok(projectiles.list[0].position.y < 10);
  assert.ok(projectiles.list[0].velocity.y < 0);
});

test('depois do alcance máximo o projétil se perde', () => {
  const projectiles = new Projectiles();
  projectiles.launch({ origin: { x: 0, y: 0, z: 0 }, direction: { x: 0, y: 0, z: 1 }, speed: 30, gravity: 0, maxDistance: 10, payload: null });
  const [impact] = run(projectiles, NOTHING, 1);
  assert.equal(impact.kind, ImpactKind.SPENT);
  assert.equal(impact.block, null);
});
