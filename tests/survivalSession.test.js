import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BreathTracker } from '../src/survival/breath.js';
import { RestKind } from '../src/survival/rest.js';
import { Condition, ShortRestBlocker } from '../src/survival/vitals.js';
import { RestRefusal } from '../src/survival/rest.js';
import { DEATH_SAVE_INTERVAL, RESPAWN_DELAY, STABLE_WAKE_UNIT, SurvivalSession } from '../src/game/survivalSession.js';
import { Medium } from '../src/world/blockTypes.js';
import { createVitals, scriptedDice } from './survivalFixtures.js';

function fakePlayer() {
  return {
    position: { x: 5, y: 40, z: 5 },
    grounded: true,
    body: Medium.AIR,
    head: Medium.AIR,
    currentMedium() { return this.body; },
    headMedium() { return this.head; },
  };
}

function setup({ rolls = [], vitalsRolls = [], capacity = 30, atCamp = true } = {}) {
  const player = fakePlayer();
  const vitals = createVitals({ rolls: vitalsRolls });
  const events = { rests: [], respawns: 0, deaths: [] };
  const session = new SurvivalSession({
    vitals,
    breath: new BreathTracker({ capacity }),
    player,
    roll: scriptedDice(rolls),
    respawn: async () => { events.respawns += 1; },
    onRest: (kind) => events.rests.push(kind),
    isAtCamp: () => atCamp,
    onDeath: (position) => events.deaths.push(position),
  });
  return { player, vitals, events, session };
}

function tick(session, seconds, step = 0.5, moving = false) {
  for (let t = 0; t < seconds - 1e-9; t += step) session.update(step, { moving });
}

function dropFrom(session, player, height) {
  player.grounded = false;
  player.position.y = 40 + height;
  session.update(0.05, { moving: false });
  player.position.y = 40;
  player.grounded = true;
  session.update(0.05, { moving: false });
}

test('queda rola 1d6 por 10 pés e aplica o dano', () => {
  const { player, vitals, session } = setup({ rolls: [4, 3] });
  dropFrom(session, player, 7);
  assert.equal(vitals.hitPoints, 12 - 7);
});

test('queda na água causa metade do dano, arredondado para baixo', () => {
  const { player, vitals, session } = setup({ rolls: [5, 4] });
  player.grounded = false;
  player.position.y = 47;
  session.update(0.05, { moving: false });
  player.position.y = 40;
  player.body = Medium.WATER;
  session.update(0.05, { moving: false });
  assert.equal(vitals.hitPoints, 12 - 4);
});

test('afogamento soma Exaustão e respirar de novo a remove', () => {
  const { player, vitals, session } = setup({ capacity: 30 });
  player.head = Medium.WATER;
  tick(session, 42);
  assert.equal(vitals.exhaustion, 2);
  player.head = Medium.AIR;
  session.update(0.1, { moving: false });
  assert.equal(vitals.exhaustion, 0);
});

test('descanso curto completo cura e avisa; mover-se interrompe', () => {
  const { player, vitals, events, session } = setup({ rolls: [6, 4], vitalsRolls: [5] });
  dropFrom(session, player, 7);
  assert.equal(session.startRest(RestKind.SHORT), true);
  tick(session, 30);
  assert.equal(vitals.hitPoints, 12 - 10 + Math.floor((5 + 2) / 2));
  assert.deepEqual(events.rests, [RestKind.SHORT]);
  session.startRest(RestKind.LONG);
  session.update(0.5, { moving: true });
  assert.equal(session.status().rest, null);
});

test('levar dano interrompe o descanso', () => {
  const { player, session } = setup({ rolls: [2, 2] });
  session.startRest(RestKind.LONG);
  dropFrom(session, player, 7);
  assert.equal(session.status().rest, null);
});

test('inconsciente rola teste contra a morte a cada 6 s e não age', () => {
  const { vitals, session } = setup({ vitalsRolls: [12, 13, 14], rolls: [2] });
  vitals.takeDamage(12);
  assert.equal(session.canAct(), false);
  assert.equal(session.startRest(RestKind.SHORT), false);
  tick(session, DEATH_SAVE_INTERVAL * 3);
  assert.equal(vitals.condition, Condition.STABLE);
  assert.equal(session.status().wakeIn, STABLE_WAKE_UNIT * 2);
  tick(session, STABLE_WAKE_UNIT);
  assert.ok(Math.abs(session.status().wakeIn - STABLE_WAKE_UNIT) < 1e-6);
  tick(session, STABLE_WAKE_UNIT);
  assert.equal(session.status().wakeIn, null);
  assert.equal(vitals.condition, Condition.CONSCIOUS);
  assert.equal(vitals.hitPoints, 1);
  assert.equal(session.canAct(), true);
});

test('ao morrer guarda o local, espera e renasce com tudo zerado', async () => {
  const { player, vitals, events, session } = setup();
  player.position = { x: 12, y: 33, z: -4 };
  vitals.gainExhaustion(6);
  session.update(0.1, { moving: false });
  assert.deepEqual(session.status().lastDeath, { x: 12, y: 33, z: -4 });
  assert.deepEqual(events.deaths, [{ x: 12, y: 33, z: -4 }]);
  tick(session, RESPAWN_DELAY - 0.5);
  assert.equal(events.respawns, 0);
  tick(session, 1);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(events.respawns, 1);
  assert.equal(vitals.condition, Condition.CONSCIOUS);
  assert.equal(vitals.exhaustion, 0);
  assert.equal(vitals.hitPoints, 12);
});

test('speedFactor aplica a Exaustão ao deslocamento', () => {
  const { vitals, session } = setup();
  vitals.gainExhaustion(3);
  assert.equal(session.speedFactor(30), 15 / 30);
});

test('descanso curto sem Dado de Vida avisa que não vai curar, mas acontece', () => {
  const { player, vitals, events, session } = setup({ rolls: [6, 4], vitalsRolls: [5] });
  dropFrom(session, player, 7);
  session.startRest(RestKind.SHORT);
  assert.equal(session.status().restNotice, null);
  tick(session, 30);
  session.startRest(RestKind.SHORT);
  assert.equal(session.status().restNotice, ShortRestBlocker.NO_HIT_DICE);
  assert.equal(session.status().hitDiceLeft, 0);
  const before = vitals.hitPoints;
  tick(session, 30);
  assert.equal(vitals.hitPoints, before);
  assert.deepEqual(events.rests, [RestKind.SHORT, RestKind.SHORT]);
  assert.equal(session.status().restNotice, null);
});

test('descanso longo só começa num acampamento e avisa quando recusado', () => {
  const { session } = setup({ atCamp: false });
  assert.equal(session.startRest(RestKind.LONG), false);
  assert.equal(session.status().notice, RestRefusal.NO_CAMP);
  assert.equal(session.status().rest, null);
  assert.equal(session.startRest(RestKind.SHORT), true);
});

test('o aviso de recusa some sozinho depois de alguns segundos', () => {
  const { session } = setup({ atCamp: false });
  session.startRest(RestKind.LONG);
  tick(session, 5);
  assert.equal(session.status().notice, null);
});

test('começar um descanso apaga o aviso de recusa anterior', () => {
  let atCamp = false;
  const { session } = setup();
  session.isAtCamp = () => atCamp;
  session.startRest(RestKind.LONG);
  atCamp = true;
  assert.equal(session.startRest(RestKind.LONG), true);
  assert.equal(session.status().notice, null);
});
