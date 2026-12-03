import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crossesHazard, detourAround, isFallenIntoWell, isInWellHazard, safeExit, wellHazard } from '../src/npc/plazaSafety.js';
import { avoidanceDirection } from '../src/npc/avoidance.js';

const PLAN = Object.freeze({ well: { minX: 9, minZ: 9, padY: 30 } });

test('a boca do poço e a borda ao redor são área insegura', () => {
  const hazard = wellHazard(PLAN);
  assert.deepEqual(hazard, { minX: 8, minZ: 8, maxX: 13, maxZ: 13 });
  assert.equal(isInWellHazard(PLAN, 10.5, 10.5), true);
  assert.equal(isInWellHazard(PLAN, 8.2, 12.9), true);
  assert.equal(isInWellHazard(PLAN, 13.4, 10), false);
});

test('um caminho que cruza o poço ganha um desvio pelas quinas, sem cruzá-lo', () => {
  const hazard = wellHazard(PLAN);
  const from = { x: 3.5, z: 10.5 };
  const to = { x: 18.5, z: 11 };
  assert.equal(crossesHazard(hazard, from, to), true);
  const detour = detourAround(hazard, from, to);
  assert.ok(detour.length >= 1 && detour.length <= 2);
  const legs = [from, ...detour, to];
  legs.slice(1).forEach((point, index) => assert.equal(crossesHazard(hazard, legs[index], point), false));
  assert.deepEqual(detourAround(hazard, { x: 3, z: 3 }, { x: 3, z: 20 }), []);
});

test('quem caiu no poço é reconhecido e tem uma saída segura do lado de fora', () => {
  assert.equal(isFallenIntoWell(PLAN, { x: 10.5, y: 29, z: 10.5 }), true);
  assert.equal(isFallenIntoWell(PLAN, { x: 10.5, y: 32, z: 10.5 }), false, 'em cima da borda');
  assert.equal(isFallenIntoWell(PLAN, { x: 4.5, y: 29, z: 10.5 }), false);
  const exit = safeExit(PLAN, { x: 10.2, z: 10.9 });
  assert.equal(isInWellHazard(PLAN, exit.x, exit.z), false);
});

function walker(x, z) {
  return { position: { x, y: 30, z }, body: { width: 0.6, height: 1.8 } };
}

test('o morador desvia de quem está parado à frente e espera se não há por onde passar', () => {
  const me = walker(0, 0);
  const east = { x: 1, z: 0 };
  assert.deepEqual(avoidanceDirection(me, east, [walker(-1, 0)]), east, 'quem está atrás não atrapalha');
  const turned = avoidanceDirection(me, east, [me, walker(0.9, 0)]);
  assert.notEqual(turned, null);
  assert.ok(Math.abs(turned.z) > 0.5 && turned.x > 0, 'contorna pela lateral, ainda avançando');
  const boxedIn = [walker(0.9, 0), walker(0.6, 0.8), walker(0.6, -0.8)];
  assert.equal(avoidanceDirection(me, east, boxedIn), null, 'espera');
});
