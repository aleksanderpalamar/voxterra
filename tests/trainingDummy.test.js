import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTION_COOLDOWN, ActionClock } from '../src/combat/actionClock.js';
import { DummyState, TRAINING_DUMMY, TrainingDummies } from '../src/combat/trainingDummy.js';

const AT = Object.freeze({ x: 3, y: 10, z: -2 });

test('o boneco começa inteiro com CA 12 e 20 PV', () => {
  assert.deepEqual(new TrainingDummies().status(AT), { hitPoints: 20, maxHitPoints: 20, armorClass: 12, state: DummyState.STANDING });
  assert.equal(TRAINING_DUMMY.recoverySeconds, 60);
});

test('cada boneco guarda o próprio dano e cai ao chegar a 0 PV', () => {
  const dummies = new TrainingDummies();
  assert.equal(dummies.hit(AT, 7).hitPoints, 13);
  assert.equal(dummies.status({ x: 0, y: 0, z: 0 }).hitPoints, 20);
  const downed = dummies.hit(AT, 30);
  assert.equal(downed.hitPoints, 0);
  assert.equal(downed.state, DummyState.DOWNED);
});

test('um minuto sem apanhar devolve todos os PV; apanhar reinicia a contagem', () => {
  const dummies = new TrainingDummies();
  dummies.hit(AT, 5);
  dummies.update(50);
  dummies.hit(AT, 1);
  dummies.update(50);
  assert.equal(dummies.status(AT).hitPoints, 14);
  dummies.update(10);
  assert.equal(dummies.status(AT).hitPoints, 20);
});

test('quebrar o boneco esquece o dano dele', () => {
  const dummies = new TrainingDummies();
  dummies.hit(AT, 5);
  dummies.forget(AT);
  assert.equal(dummies.status(AT).hitPoints, 20);
});

test('uma ação a cada 1,5 s', () => {
  const clock = new ActionClock();
  assert.equal(ACTION_COOLDOWN, 1.5);
  assert.equal(clock.spend(), true);
  assert.equal(clock.spend(), false);
  clock.update(1.4);
  assert.equal(clock.ready, false);
  clock.update(0.1);
  assert.equal(clock.spend(), true);
});
