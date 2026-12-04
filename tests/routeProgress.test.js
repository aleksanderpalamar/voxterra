import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passedWaypoints } from '../src/npc/routeProgress.js';

test('empurrado para fora da porta, o morador não volta para dentro só para sair de novo', () => {
  const route = [{ x: 0.5, z: 2.5 }, { x: 0.5, z: 0.5 }, { x: 0.5, z: 1.5 }, { x: 0.5, z: 2.5 }, { x: 4.5, z: 2.5 }];
  assert.equal(passedWaypoints(route, { x: 0.7, z: 2.6 }), 3);
});

test('longe de qualquer ponto adiante, a rota segue igual', () => {
  const route = [{ x: 0.5, z: 0.5 }, { x: 3.5, z: 0.5 }, { x: 6.5, z: 0.5 }];
  assert.equal(passedWaypoints(route, { x: 0.2, z: 0.4 }), 0);
});
