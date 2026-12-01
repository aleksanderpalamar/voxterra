import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StatsPanel } from '../src/hud/statsPanel.js';

function setup(initial) {
  const element = { hidden: false };
  const saved = [];
  const panel = new StatsPanel({ element, preference: { load: () => initial, save: (value) => saved.push(value) } });
  return { element, saved, panel };
}

test('StatsPanel começa conforme a preferência salva', () => {
  assert.equal(setup(true).element.hidden, false);
  assert.equal(setup(false).element.hidden, true);
});

test('toggle esconde e mostra o painel e grava a escolha', () => {
  const { element, saved, panel } = setup(true);
  panel.toggle();
  assert.equal(element.hidden, true);
  panel.toggle();
  assert.equal(element.hidden, false);
  assert.deepEqual(saved, [false, true]);
});
