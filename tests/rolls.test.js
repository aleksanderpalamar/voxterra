import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AttackOutcome, RollMode, attackOutcome, rollD20, rollDamage } from '../src/combat/rolls.js';

function sequence(...values) {
  const rolls = [...values];
  const sides = [];
  const roll = (side) => {
    sides.push(side);
    return rolls.shift();
  };
  return { roll, sides };
}

test('d20 normal rola uma vez; vantagem fica com o maior e desvantagem com o menor', () => {
  assert.equal(rollD20(sequence(7).roll), 7);
  assert.equal(rollD20(sequence(7, 15).roll, RollMode.ADVANTAGE), 15);
  assert.equal(rollD20(sequence(7, 15).roll, RollMode.DISADVANTAGE), 7);
  const { roll, sides } = sequence(3, 4);
  rollD20(roll, RollMode.ADVANTAGE);
  assert.deepEqual(sides, [20, 20]);
});

test('o ataque acerta quando o total iguala ou passa a CA', () => {
  assert.equal(attackOutcome(10, 12, 12), AttackOutcome.HIT);
  assert.equal(attackOutcome(9, 11, 12), AttackOutcome.MISS);
});

test('20 natural é crítico e 1 natural sempre erra', () => {
  assert.equal(attackOutcome(20, 21, 30), AttackOutcome.CRITICAL);
  assert.equal(attackOutcome(1, 15, 5), AttackOutcome.MISS);
});

test('o dano soma os dados e o modificador; o crítico dobra só os dados', () => {
  assert.equal(rollDamage(sequence(6).roll, { count: 1, sides: 8 }, 3, AttackOutcome.HIT), 9);
  const { roll, sides } = sequence(6, 2);
  assert.equal(rollDamage(roll, { count: 1, sides: 8 }, 3, AttackOutcome.CRITICAL), 11);
  assert.deepEqual(sides, [8, 8]);
});

test('erro não causa dano e o dano nunca fica negativo', () => {
  assert.equal(rollDamage(sequence(6).roll, { count: 1, sides: 8 }, 3, AttackOutcome.MISS), 0);
  assert.equal(rollDamage(sequence(1).roll, { count: 1, sides: 4 }, -3, AttackOutcome.HIT), 0);
});
