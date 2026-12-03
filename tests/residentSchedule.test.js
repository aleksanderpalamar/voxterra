import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Profession } from '../src/society/professions.js';
import { Routine, MAX_PERSONAL_SHIFT, Place, Shift, activityAt, personalShift, shiftOf } from '../src/npc/schedule.js';

function npc(profession, index = 4) {
  return { id: `s:0:0:0:${index}`, index, profession };
}

test('trabalhadores dormem à noite, trabalham de dia e se encontram na praça', () => {
  const farmer = npc(Profession.FARMER, 3);
  const shift = personalShift(farmer);
  assert.deepEqual({ ...activityAt(farmer, 2 + shift) }, { activity: Routine.SLEEP, place: Place.HOME });
  assert.deepEqual({ ...activityAt(farmer, 9 + shift) }, { activity: Routine.WORK, place: Place.WORKPLACE });
  assert.deepEqual({ ...activityAt(farmer, 12.5 + shift) }, { activity: Routine.SOCIAL, place: Place.PLAZA });
  assert.deepEqual({ ...activityAt(farmer, 19 + shift) }, { activity: Routine.SOCIAL, place: Place.PLAZA });
  assert.deepEqual({ ...activityAt(farmer, 23 + shift) }, { activity: Routine.SLEEP, place: Place.HOME });
});

test('o líder trabalha em casa; o artesão vai para a oficina', () => {
  assert.equal(activityAt(npc(Profession.ARTISAN), 10 + personalShift(npc(Profession.ARTISAN))).place, Place.WORKPLACE);
  assert.equal(activityAt(npc(Profession.LEADER, 0), 10 + personalShift(npc(Profession.LEADER, 0))).place, Place.HOME);
});

test('os guardas se revezam: metade faz a ronda de dia e metade à noite', () => {
  const day = npc(Profession.GUARD, 2);
  const night = npc(Profession.GUARD, 1);
  assert.equal(shiftOf(day), Shift.DAY);
  assert.equal(shiftOf(night), Shift.NIGHT);
  assert.equal(activityAt(day, 12).activity, Routine.PATROL);
  assert.equal(activityAt(day, 1).activity, Routine.SLEEP);
  assert.equal(activityAt(night, 1).activity, Routine.PATROL);
  assert.equal(activityAt(night, 10).activity, Routine.SLEEP);
  assert.equal(activityAt(night, 12).place, Place.HOME);
  for (let hour = 0; hour < 24; hour += 0.5) {
    const watching = [day, night].some((guard) => activityAt(guard, hour).activity === Routine.PATROL);
    assert.ok(watching, `sem ronda às ${hour}h`);
  }
});

test('cada morador tem um leve desvio pessoal no horário, e os guardas não', () => {
  const shifts = new Set(Array.from({ length: 12 }, (_, index) => personalShift(npc(Profession.FARMER, index))));
  assert.ok(shifts.size > 3);
  shifts.forEach((shift) => assert.ok(Math.abs(shift) <= MAX_PERSONAL_SHIFT));
  assert.equal(personalShift(npc(Profession.GUARD, 5)), 0);
});

test('a agenda cobre as 24 horas sem buracos', () => {
  Object.values(Profession).forEach((profession) => {
    for (let hour = 0; hour < 24; hour += 0.25) assert.ok(activityAt(npc(profession, 7), hour).activity);
  });
});
