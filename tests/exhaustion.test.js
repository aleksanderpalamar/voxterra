import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exhaustionSpeedFactor } from '../src/survival/exhaustion.js';

test('cada nível de Exaustão tira 5 pés do deslocamento', () => {
  assert.equal(exhaustionSpeedFactor(0, 30), 1);
  assert.equal(exhaustionSpeedFactor(2, 30), 20 / 30);
  assert.equal(exhaustionSpeedFactor(1, 35), 30 / 35);
  assert.equal(exhaustionSpeedFactor(7, 30), 0);
});
