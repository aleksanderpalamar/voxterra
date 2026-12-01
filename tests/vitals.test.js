import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Condition, DamageOutcome, ShortRestBlocker } from '../src/survival/vitals.js';
import { createVitals } from './survivalFixtures.js';

test('começa consciente com PV cheios, sem PV temporários nem Exaustão', () => {
  const vitals = createVitals();
  assert.deepEqual(vitals.snapshot(), {
    hitPoints: 12, maxHitPoints: 12, temporaryHitPoints: 0, hitDiceSpent: 0, exhaustion: 0, relentlessUsed: false,
  });
  assert.equal(vitals.condition, Condition.CONSCIOUS);
});

test('PV temporários absorvem o dano primeiro e não acumulam', () => {
  const vitals = createVitals();
  vitals.grantTemporary(5);
  vitals.grantTemporary(3);
  assert.equal(vitals.temporaryHitPoints, 5);
  assert.equal(vitals.takeDamage(7), DamageOutcome.HURT);
  assert.equal(vitals.temporaryHitPoints, 0);
  assert.equal(vitals.hitPoints, 10);
});

test('chegar a 0 PV deixa inconsciente; dano restante igual ao máximo mata na hora', () => {
  const downed = createVitals();
  assert.equal(downed.takeDamage(15), DamageOutcome.DOWNED);
  assert.equal(downed.condition, Condition.UNCONSCIOUS);
  assert.equal(downed.hitPoints, 0);
  const killed = createVitals();
  assert.equal(killed.takeDamage(24), DamageOutcome.KILLED);
  assert.equal(killed.condition, Condition.DEAD);
});

test('Relentless Endurance segura em 1 PV uma vez até o descanso longo', () => {
  const vitals = createVitals({ relentlessEndurance: true });
  assert.equal(vitals.takeDamage(12), DamageOutcome.ENDURED);
  assert.equal(vitals.hitPoints, 1);
  assert.equal(vitals.takeDamage(5), DamageOutcome.DOWNED);
  vitals.respawn();
  assert.equal(vitals.takeDamage(12), DamageOutcome.ENDURED);
});

test('Relentless Endurance não evita a morte por dano massivo', () => {
  const vitals = createVitals({ relentlessEndurance: true });
  assert.equal(vitals.takeDamage(24), DamageOutcome.KILLED);
});

test('testes contra a morte: 3 sucessos estabilizam, 3 falhas matam', () => {
  const stable = createVitals({ rolls: [12, 15, 10] });
  stable.takeDamage(12);
  stable.rollDeathSave(); stable.rollDeathSave();
  assert.equal(stable.condition, Condition.UNCONSCIOUS);
  stable.rollDeathSave();
  assert.equal(stable.condition, Condition.STABLE);
  const dead = createVitals({ rolls: [9, 2, 5] });
  dead.takeDamage(12);
  dead.rollDeathSave(); dead.rollDeathSave(); dead.rollDeathSave();
  assert.equal(dead.condition, Condition.DEAD);
});

test('20 natural recupera 1 PV e 1 natural conta duas falhas', () => {
  const revived = createVitals({ rolls: [20] });
  revived.takeDamage(12);
  revived.rollDeathSave();
  assert.equal(revived.condition, Condition.CONSCIOUS);
  assert.equal(revived.hitPoints, 1);
  const unlucky = createVitals({ rolls: [1] });
  unlucky.takeDamage(12);
  unlucky.rollDeathSave();
  assert.deepEqual(unlucky.deathSaves, { successes: 0, failures: 2 });
});

test('dano com 0 PV conta uma falha e quebra a estabilidade', () => {
  const vitals = createVitals({ rolls: [12, 12, 12] });
  vitals.takeDamage(12);
  vitals.rollDeathSave(); vitals.rollDeathSave(); vitals.rollDeathSave();
  assert.equal(vitals.condition, Condition.STABLE);
  vitals.takeDamage(1);
  assert.equal(vitals.condition, Condition.UNCONSCIOUS);
  assert.deepEqual(vitals.deathSaves, { successes: 0, failures: 1 });
});

test('Exaustão reduz o teste contra a morte em 2 por nível e mata no nível 6', () => {
  const vitals = createVitals({ rolls: [11] });
  vitals.gainExhaustion(1);
  vitals.takeDamage(12);
  vitals.rollDeathSave();
  assert.deepEqual(vitals.deathSaves, { successes: 0, failures: 1 });
  const exhausted = createVitals();
  assert.equal(exhausted.gainExhaustion(5), DamageOutcome.HURT);
  assert.equal(exhausted.gainExhaustion(1), DamageOutcome.KILLED);
  assert.equal(exhausted.condition, Condition.DEAD);
});

test('estável acorda com 1 PV', () => {
  const vitals = createVitals({ rolls: [12, 12, 12] });
  vitals.takeDamage(12);
  vitals.rollDeathSave(); vitals.rollDeathSave(); vitals.rollDeathSave();
  vitals.wake();
  assert.equal(vitals.condition, Condition.CONSCIOUS);
  assert.equal(vitals.hitPoints, 1);
});

test('descanso curto gasta um Dado de Vida e cura metade de dado + CON, mínimo 1', () => {
  const vitals = createVitals({ rolls: [9], constitutionModifier: 2 });
  vitals.takeDamage(10);
  assert.equal(vitals.shortRest(), 5);
  assert.equal(vitals.hitPoints, 7);
  assert.equal(vitals.shortRest(), 0);
  const weak = createVitals({ rolls: [1], constitutionModifier: -3 });
  weak.takeDamage(5);
  assert.equal(weak.shortRest(), 1);
});

test('descanso curto não enche a barra quando o dado máximo cobriria tudo', () => {
  const vitals = createVitals({ rolls: [10], constitutionModifier: 2 });
  vitals.takeDamage(11);
  vitals.shortRest();
  assert.equal(vitals.hitPoints, 1 + 6);
});

test('descanso longo recupera PV e Dados de Vida, perde PV temporários e tira 1 Exaustão', () => {
  const vitals = createVitals({ rolls: [5], relentlessEndurance: true });
  vitals.takeDamage(12);
  vitals.shortRest();
  vitals.grantTemporary(2);
  vitals.gainExhaustion(2);
  vitals.longRest();
  assert.deepEqual(vitals.snapshot(), {
    hitPoints: 12, maxHitPoints: 12, temporaryHitPoints: 0, hitDiceSpent: 0, exhaustion: 1, relentlessUsed: false,
  });
});

test('descansos exigem pelo menos 1 PV', () => {
  const vitals = createVitals();
  vitals.takeDamage(12);
  assert.equal(vitals.canRest(), false);
});

test('respawn zera tudo e restore retoma um estado salvo', () => {
  const vitals = createVitals();
  vitals.takeDamage(30);
  vitals.respawn();
  assert.equal(vitals.condition, Condition.CONSCIOUS);
  assert.equal(vitals.hitPoints, 12);
  vitals.restore({ hitPoints: 4, temporaryHitPoints: 1, hitDiceSpent: 1, exhaustion: 2, relentlessUsed: true });
  assert.deepEqual(vitals.snapshot(), {
    hitPoints: 4, maxHitPoints: 12, temporaryHitPoints: 1, hitDiceSpent: 1, exhaustion: 2, relentlessUsed: true,
  });
});

test('restore de um personagem salvo com 0 PV acorda com 1 PV', () => {
  const vitals = createVitals();
  vitals.restore({ hitPoints: 0, temporaryHitPoints: 0, hitDiceSpent: 0, exhaustion: 0, relentlessUsed: false });
  assert.equal(vitals.hitPoints, 1);
  assert.equal(vitals.condition, Condition.CONSCIOUS);
});

test('shortRestBlocker explica quando o descanso curto não vai curar', () => {
  const vitals = createVitals({ rolls: [6] });
  assert.equal(vitals.shortRestBlocker(), ShortRestBlocker.FULL_HEALTH);
  vitals.takeDamage(5);
  assert.equal(vitals.shortRestBlocker(), null);
  assert.equal(vitals.hitDiceLeft, 1);
  vitals.shortRest();
  assert.equal(vitals.hitDiceLeft, 0);
  assert.equal(vitals.shortRestBlocker(), ShortRestBlocker.NO_HIT_DICE);
  vitals.longRest();
  assert.equal(vitals.hitDiceLeft, 1);
});
