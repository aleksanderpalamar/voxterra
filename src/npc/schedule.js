import { Profession } from '../society/professions.js';
import { HOURS_PER_DAY } from '../time/worldClock.js';

export const Routine = Object.freeze({
  SLEEP: 'sleep',
  REST: 'rest',
  WORK: 'work',
  SOCIAL: 'social',
  PATROL: 'patrol',
});

export const Place = Object.freeze({
  HOME: 'home',
  WORKPLACE: 'workplace',
  PLAZA: 'plaza',
  PERIMETER: 'perimeter',
});

export const MAX_PERSONAL_SHIFT = 0.75;

function block(from, to, activity, place) {
  return Object.freeze({ from, to, activity, place });
}

const DAY_WORKER = Object.freeze([
  block(0, 6, Routine.SLEEP, Place.HOME),
  block(6, 7, Routine.REST, Place.HOME),
  block(7, 12, Routine.WORK, Place.WORKPLACE),
  block(12, 13, Routine.SOCIAL, Place.PLAZA),
  block(13, 18, Routine.WORK, Place.WORKPLACE),
  block(18, 21, Routine.SOCIAL, Place.PLAZA),
  block(21, 24, Routine.SLEEP, Place.HOME),
]);

const DAY_WATCH = Object.freeze([
  block(0, 5, Routine.SLEEP, Place.HOME),
  block(5, 6, Routine.REST, Place.HOME),
  block(6, 18, Routine.PATROL, Place.PERIMETER),
  block(18, 20, Routine.SOCIAL, Place.PLAZA),
  block(20, 24, Routine.SLEEP, Place.HOME),
]);

const NIGHT_WATCH = Object.freeze([
  block(0, 6, Routine.PATROL, Place.PERIMETER),
  block(6, 14, Routine.SLEEP, Place.HOME),
  block(14, 17, Routine.REST, Place.HOME),
  block(17, 18, Routine.SOCIAL, Place.PLAZA),
  block(18, 24, Routine.PATROL, Place.PERIMETER),
]);

const HOME_WORKERS = new Set([Profession.ARTISAN, Profession.LEADER]);

export const Shift = Object.freeze({
  DAY: 'day',
  NIGHT: 'night',
});

export function shiftOf(npc) {
  return npc.index % 2 === 0 ? Shift.DAY : Shift.NIGHT;
}

export function scheduleFor(npc) {
  if (npc.profession === Profession.GUARD) return shiftOf(npc) === Shift.DAY ? DAY_WATCH : NIGHT_WATCH;
  return DAY_WORKER;
}

export function personalShift(npc) {
  if (npc.profession === Profession.GUARD) return 0;
  const steps = 7;
  return ((npc.index * 5) % steps) / (steps - 1) * 2 * MAX_PERSONAL_SHIFT - MAX_PERSONAL_SHIFT;
}

function wrap(hour) {
  return ((hour % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY;
}

function workplaceOf(npc, place) {
  if (place !== Place.WORKPLACE) return place;
  return HOME_WORKERS.has(npc.profession) ? Place.HOME : Place.WORKPLACE;
}

export function activityAt(npc, hour) {
  const local = wrap(hour - personalShift(npc));
  const entry = scheduleFor(npc).find(({ from, to }) => local >= from && local < to);
  return Object.freeze({ activity: entry.activity, place: workplaceOf(npc, entry.place) });
}
