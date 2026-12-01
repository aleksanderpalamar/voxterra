import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatStashHint } from '../src/hud/stashHint.js';

test('sem sacos não há dica', () => {
  assert.equal(formatStashHint(null), null);
});

test('mostra a distância arredondada e onde ficou o saco mais próximo', () => {
  assert.equal(formatStashHint({ distance: 36.6, position: { x: 12.4, y: 30, z: -40.5 } }), 'Pertences: 37 blocos · X 12, Z -41');
  assert.equal(formatStashHint({ distance: 0.9, position: { x: 0, y: 30, z: 0 } }), 'Pertences: 1 bloco · X 0, Z 0');
});
