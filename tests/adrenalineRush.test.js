import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AdrenalineRush, RUSH_SETTINGS } from '../src/player/adrenalineRush.js';

function advance(rush, seconds) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.5) rush.update(0.5);
}

test('Adrenaline Rush dura uma rodada de 6 segundos e dobra a velocidade (Dash)', () => {
  assert.equal(RUSH_SETTINGS.duration, 6);
  assert.equal(RUSH_SETTINGS.speedMultiplier, 2);
});

test('começa com usos iguais ao bônus de proficiência e sem efeito', () => {
  const rush = new AdrenalineRush({ uses: 2 });
  assert.deepEqual(rush.status(), { usesLeft: 2, maxUses: 2, activeRemaining: 0, rechargeRemaining: 0 });
  assert.equal(rush.speedMultiplier, 1);
});

test('activate gasta um uso e dobra a velocidade até o fim da rodada', () => {
  const rush = new AdrenalineRush({ uses: 2 });
  assert.equal(rush.activate(), true);
  assert.equal(rush.speedMultiplier, 2);
  assert.equal(rush.status().usesLeft, 1);
  advance(rush, 6);
  assert.equal(rush.speedMultiplier, 1);
});

test('não acumula ativações nem funciona sem usos', () => {
  const rush = new AdrenalineRush({ uses: 1 });
  rush.activate();
  assert.equal(rush.activate(), false);
  advance(rush, 6);
  assert.equal(rush.activate(), false);
  assert.equal(rush.status().usesLeft, 0);
});

test('cada uso gasto volta depois do tempo de recarga', () => {
  const rush = new AdrenalineRush({ uses: 2, settings: { ...RUSH_SETTINGS, recharge: 10 } });
  rush.activate();
  advance(rush, 6);
  rush.activate();
  advance(rush, 4);
  assert.equal(rush.status().usesLeft, 1);
  assert.equal(rush.status().rechargeRemaining, 6);
  advance(rush, 6);
  assert.equal(rush.status().usesLeft, 2);
  assert.equal(rush.status().rechargeRemaining, 0);
});
