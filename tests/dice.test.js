import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from '../src/core/random.js';
import { createRoll } from '../src/survival/dice.js';

test('createRoll rola valores de 1 até o número de faces', () => {
  const roll = createRoll(createRandom(5));
  const results = Array.from({ length: 500 }, () => roll(6));
  assert.ok(results.every((value) => Number.isInteger(value) && value >= 1 && value <= 6));
  assert.deepEqual(new Set(results), new Set([1, 2, 3, 4, 5, 6]));
});
