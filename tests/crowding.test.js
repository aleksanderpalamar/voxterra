import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crowdPushes, separation } from '../src/npc/crowding.js';

const BODY = Object.freeze({ width: 0.6, height: 1.8 });

function someone(x, z, y = 0, body = BODY) {
  return { position: { x, y, z }, body };
}

test('quem se sobrepõe a um obstáculo é empurrado para fora, na horizontal', () => {
  const push = separation(someone(0.4, 0), someone(0, 0));
  assert.ok(Math.abs(push.x - 0.2) < 1e-9);
  assert.equal(push.z, 0);
});

test('corpos que não se tocam não são empurrados', () => {
  assert.equal(separation(someone(0.6, 0), someone(0, 0)), null);
  assert.equal(separation(someone(0.2, 0, 2), someone(0, 0)), null, 'um acima do outro não se empurram');
});

test('corpos no mesmo ponto se afastam numa direção fixa', () => {
  const push = separation(someone(0, 0), someone(0, 0));
  assert.ok(Math.abs(Math.hypot(push.x, push.z) - 0.6) < 1e-9);
});

test('dois moradores sobrepostos dividem o empurrão; o obstáculo fixo empurra só o morador', () => {
  const movers = [someone(0, 0), someone(0.4, 0)];
  const pushes = crowdPushes(movers, []);
  assert.ok(Math.abs(pushes[0].x + 0.1) < 1e-9);
  assert.ok(Math.abs(pushes[1].x - 0.1) < 1e-9);
  const blocked = crowdPushes([someone(0.4, 0)], [someone(0, 0)]);
  assert.ok(Math.abs(blocked[0].x - 0.2) < 1e-9);
});

test('quem não encosta em ninguém fica onde está', () => {
  assert.deepEqual(crowdPushes([someone(0, 0), someone(5, 5)], [someone(-5, 0)]), [{ x: 0, z: 0 }, { x: 0, z: 0 }]);
});
