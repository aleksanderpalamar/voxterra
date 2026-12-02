import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightningPath } from '../src/effects/lightning.js';
import { Particles, mixColor, particleLook } from '../src/effects/particles.js';

const ORIGIN = Object.freeze({ x: 0, y: 0, z: 0 });

test('partículas andam, sofrem gravidade e somem ao fim da vida', () => {
  const particles = new Particles();
  particles.spawn({ position: ORIGIN, velocity: { x: 2, y: 0, z: 0 }, life: 1, size: 0.2, color: 0xffffff, gravity: 10 });
  particles.update(0.5);
  const [particle] = particles.list;
  assert.ok(Math.abs(particle.x - 1) < 1e-9);
  assert.ok(particle.y < 0 && particle.vy < 0);
  particles.update(0.6);
  assert.equal(particles.list.length, 0);
});

test('o arrasto freia a partícula e o limite descarta as mais antigas', () => {
  const particles = new Particles(2);
  particles.spawn({ position: ORIGIN, velocity: { x: 10, y: 0, z: 0 }, life: 5, size: 0.1, color: 0, drag: 1 });
  particles.update(0.5);
  assert.ok(particles.list[0].vx < 10);
  particles.spawn({ position: { x: 1, y: 0, z: 0 }, life: 5, size: 0.1, color: 0 });
  particles.spawn({ position: { x: 2, y: 0, z: 0 }, life: 5, size: 0.1, color: 0 });
  assert.deepEqual(particles.list.map(({ x }) => x), [1, 2]);
});

test('a aparência muda de cor e tamanho e desbota ao longo da vida', () => {
  assert.deepEqual(mixColor(0x000000, 0xffffff, 0.5), [0.5, 0.5, 0.5]);
  const particle = { age: 0.5, life: 1, size: 0.2, endSize: 0.4, color: 0xff0000, endColor: 0x0000ff };
  const look = particleLook(particle);
  assert.ok(Math.abs(look.size - 0.3) < 1e-9);
  assert.deepEqual(look.color, [0.5, 0, 0.5]);
  assert.equal(look.alpha, 0.75);
});

test('o raio liga os dois pontos com desvios no meio', () => {
  const values = [0.9, 0.1, 0.5];
  let index = 0;
  const path = lightningPath({ x: 0, y: 0, z: 0 }, { x: 4, y: 0, z: 0 }, 4, 0.5, () => values[index++ % 3]);
  assert.equal(path.length, 5);
  assert.deepEqual(path[0], { x: 0, y: 0, z: 0 });
  assert.deepEqual(path[4], { x: 4, y: 0, z: 0 });
  assert.ok(path.slice(1, 4).some(({ y, z }) => y !== 0 || z !== 0));
});
