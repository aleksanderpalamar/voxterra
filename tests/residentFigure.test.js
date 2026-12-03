import { test } from 'node:test';
import assert from 'node:assert/strict';
import { residentFigure, STILL_POSE } from '../src/render/residentFigure.js';
import { Presence } from '../src/npc/residentAgent.js';

const awake = { presence: Presence.VISIBLE, bed: null, position: { x: 1, y: 2, z: 3 }, yaw: 0.5 };

test('acordado: aparece de pé, com o passo normal', () => {
  assert.deepEqual(residentFigure(awake), { visible: true, lying: false });
});

test('dormindo na cama: aparece deitado e parado', () => {
  const asleep = { ...awake, presence: Presence.ASLEEP, bed: { foot: {}, head: {} } };
  assert.deepEqual(residentFigure(asleep), { visible: true, lying: true });
  assert.deepEqual(Object.values(STILL_POSE), [0, 0, 0, 0]);
});

test('recolhido sem cama: continua fora de vista, como antes', () => {
  assert.deepEqual(residentFigure({ ...awake, presence: Presence.ASLEEP }), { visible: false, lying: false });
});
