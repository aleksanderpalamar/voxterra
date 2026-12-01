import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FallTracker, fallDamageDice } from '../src/survival/fallTracker.js';

test('fallDamageDice: 1d6 a cada 10 pés (3,048 blocos), até 20d6', () => {
  assert.equal(fallDamageDice(3), 0);
  assert.equal(fallDamageDice(3.1), 1);
  assert.equal(fallDamageDice(6.2), 2);
  assert.equal(fallDamageDice(500), 20);
});

function fall(tracker, from, to, { intoWater = false } = {}) {
  tracker.update({ y: from, grounded: true, inWater: false });
  for (let y = from; y > to; y -= 0.5) tracker.update({ y, grounded: false, inWater: false });
  return tracker.update({ y: to, grounded: !intoWater, inWater: intoWater });
}

test('FallTracker mede a queda desde o ponto mais alto até o pouso', () => {
  const tracker = new FallTracker();
  assert.deepEqual(fall(tracker, 40, 33), { dice: 2, halved: false });
});

test('pulos e quedas curtas não causam dano', () => {
  const tracker = new FallTracker();
  assert.equal(fall(tracker, 30, 28.5), null);
});

test('cair na água reduz o dano à metade', () => {
  const tracker = new FallTracker();
  assert.deepEqual(fall(tracker, 50, 30, { intoWater: true }), { dice: 6, halved: true });
});

test('reset descarta a queda em andamento (renascimento ou teleporte)', () => {
  const tracker = new FallTracker();
  tracker.update({ y: 80, grounded: false, inWater: false });
  tracker.reset();
  assert.equal(tracker.update({ y: 30, grounded: true, inWater: false }), null);
});
