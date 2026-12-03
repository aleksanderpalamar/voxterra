import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BedAccess, bedAccess, wakeElapsed, WAKE_HOUR } from '../src/survival/sleep.js';
import { SECONDS_PER_HOUR, WorldClock } from '../src/time/worldClock.js';

const at = (day, hour) => ((day - 1) * 24 + hour) * SECONDS_PER_HOUR;

test('a cama do jogador vale antes de qualquer regra de hospedagem', () => {
  assert.equal(bedAccess({ ownedByPlayer: true, residentBed: true, lodged: false }), BedAccess.OWN);
  assert.equal(bedAccess({ ownedByPlayer: true, residentBed: false, lodged: false }), BedAccess.OWN);
});

test('a cama gerada para um morador só serve com hospedagem paga', () => {
  assert.equal(bedAccess({ ownedByPlayer: false, residentBed: true, lodged: true }), BedAccess.LODGED);
  assert.equal(bedAccess({ ownedByPlayer: false, residentBed: true, lodged: false }), BedAccess.RESIDENT);
});

test('uma cama que o povoado não gerou só pode ter sido posta pelo jogador', () => {
  assert.equal(bedAccess({ ownedByPlayer: false, residentBed: false, lodged: false }), BedAccess.OWN);
});

test('dormir à noite acorda no amanhecer seguinte', () => {
  assert.equal(WAKE_HOUR, 6);
  assert.equal(wakeElapsed(at(1, 22)), at(2, 6));
  assert.equal(wakeElapsed(at(2, 2)), at(2, 6));
  assert.equal(wakeElapsed(at(1, 18.5)), at(2, 6));
});

test('de dia, a cama completa as 8 horas do descanso longo (2 já passadas descansando)', () => {
  assert.equal(wakeElapsed(at(1, 10)), at(1, 16));
  assert.equal(wakeElapsed(at(1, 7)), at(1, 13));
});

test('o relógio só salta para a frente', () => {
  const clock = new WorldClock(at(1, 22));
  clock.skipTo(at(2, 6));
  assert.equal(clock.hour, 6);
  assert.equal(clock.day, 2);
  clock.skipTo(at(1, 3));
  assert.equal(clock.day, 2);
});
