import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROBE_SIZE, probeOrigin } from '../src/lighting/probeWindow.js';
import { skyLight } from '../src/lighting/skyLight.js';
import { MAX_SHADOW_CASTERS, shadowCasters } from '../src/lighting/shadowCasters.js';

const BODY = Object.freeze({ width: 0.6, height: 1.8 });

test('probeOrigin centraliza a grade de sondas no bloco do jogador, cobrindo toda a altura', () => {
  assert.deepEqual(probeOrigin({ x: 10.7, y: 30, z: -0.2 }), { x: 10 - PROBE_SIZE / 2, y: 0, z: -1 - PROBE_SIZE / 2 });
});

test('skyLight converte as cores do céu para linear e escala pela luz de preenchimento', () => {
  const day = skyLight({ zenith: 0xffffff, horizon: 0x000000, ambient: 0.75, hemisphere: 0.85 });
  const night = skyLight({ zenith: 0xffffff, horizon: 0x000000, ambient: 0.2, hemisphere: 0.28 });
  assert.ok(day.zenith[0] > night.zenith[0] * 3);
  assert.ok(day.horizon[1] > 0);
  assert.ok(day.zenith[2] > day.horizon[2]);
});

test('skyLight mantém a luz do céu perto do neutro, sem azular demais as sombras', () => {
  const { zenith } = skyLight({ zenith: 0x3d7bd9, horizon: 0xa9d3f5, ambient: 0.75, hemisphere: 0.85 });
  assert.ok(zenith[0] / zenith[2] > 0.4);
});

test('skyLight dá uma luz ambiente de reserva entre o horizonte e o zênite', () => {
  const light = skyLight({ zenith: 0xffffff, horizon: 0xffffff, ambient: 0.75, hemisphere: 0.85 });
  assert.ok(light.ambient.every((value, index) => value > 0 && value <= light.zenith[index]));
});

test('shadowCasters inclui o jogador e os moradores visíveis como caixas do corpo', () => {
  const player = { position: { x: 0, y: 10, z: 0 }, dimensions: BODY };
  const agents = [{ position: { x: 4, y: 10, z: 0 }, body: BODY }];
  const boxes = shadowCasters(player, agents);
  assert.equal(boxes.length, 2);
  assert.equal(boxes[0].minY, 10);
  assert.ok(Math.abs(boxes[0].maxY - 11.8) < 1e-9);
  assert.ok(boxes[1].minX > 3 && boxes[1].maxX < 5);
});

test('shadowCasters limita a quantidade e fica com os moradores mais próximos', () => {
  const player = { position: { x: 0, y: 0, z: 0 }, dimensions: BODY };
  const agents = Array.from({ length: 30 }, (_, index) => ({ position: { x: 30 - index, y: 0, z: 0 }, body: BODY }));
  const boxes = shadowCasters(player, agents);
  assert.equal(boxes.length, MAX_SHADOW_CASTERS);
  assert.ok(boxes.every((box) => box.minX < MAX_SHADOW_CASTERS));
});
