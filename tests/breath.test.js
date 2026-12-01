import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BreathTracker, breathCapacity } from '../src/survival/breath.js';

test('fôlego dura 1 + mod. de CON minutos, no mínimo 30 segundos', () => {
  assert.equal(breathCapacity(2), 180);
  assert.equal(breathCapacity(0), 60);
  assert.equal(breathCapacity(-1), 30);
  assert.equal(breathCapacity(-3), 30);
});

test('sem fôlego, ganha 1 Exaustão a cada rodada de 6 s', () => {
  const breath = new BreathTracker({ capacity: 30 });
  assert.equal(breath.update(30, true).exhaustionGained, 0);
  assert.equal(breath.status().suffocating, true);
  assert.equal(breath.update(5.9, true).exhaustionGained, 0);
  assert.equal(breath.update(0.2, true).exhaustionGained, 1);
  assert.equal(breath.update(12, true).exhaustionGained, 2);
});

test('voltar a respirar recupera o fôlego e remove a Exaustão do sufocamento', () => {
  const breath = new BreathTracker({ capacity: 30 });
  breath.update(43, true);
  const surfaced = breath.update(0.1, false);
  assert.equal(surfaced.exhaustionRecovered, 2);
  assert.deepEqual(breath.status(), { remaining: 30, capacity: 30, submerged: false, suffocating: false });
  assert.equal(breath.update(0.1, false).exhaustionRecovered, 0);
});

test('a Exaustão do sufocamento sobrevive ao salvar e volta a sair ao respirar', () => {
  const breath = new BreathTracker({ capacity: 30 });
  breath.update(37, true);
  const saved = breath.snapshot();
  assert.deepEqual(saved, { suffocationExhaustion: 1 });
  const restored = new BreathTracker({ capacity: 30 });
  restored.restore(saved);
  assert.equal(restored.update(0.1, false).exhaustionRecovered, 1);
});
