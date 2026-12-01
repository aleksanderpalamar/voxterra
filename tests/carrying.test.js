import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Load, carryCapacity, dragCapacity, loadOf, loadSpeedFactor } from '../src/inventory/carrying.js';

test('capacidade de carga do SRD para criaturas médias: FOR × 15 e FOR × 30', () => {
  assert.equal(carryCapacity(10), 150);
  assert.equal(dragCapacity(10), 300);
});

test('acima de FOR × 15 o personagem fica sobrecarregado', () => {
  assert.equal(loadOf(150, 10), Load.NORMAL);
  assert.equal(loadOf(150.5, 10), Load.HEAVY);
});

test('sobrecarregado, o deslocamento cai para 5 pés', () => {
  assert.equal(loadSpeedFactor(Load.NORMAL, 30), 1);
  assert.equal(loadSpeedFactor(Load.HEAVY, 30), 5 / 30);
  assert.equal(loadSpeedFactor(Load.HEAVY, 35), 5 / 35);
});
