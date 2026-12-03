import { HOURS_PER_DAY, SECONDS_PER_HOUR } from '../time/worldClock.js';

export const WAKE_HOUR = 6;
export const BEDTIME_HOUR = 18;
const DAYTIME_SLEEP_HOURS = 6;

export const BedAccess = Object.freeze({
  OWN: 'own',
  LODGED: 'lodged',
  RESIDENT: 'resident',
});

export function bedAccess({ ownedByPlayer, residentBed, lodged }) {
  if (ownedByPlayer || !residentBed) return BedAccess.OWN;
  return lodged ? BedAccess.LODGED : BedAccess.RESIDENT;
}

function isNight(hour) {
  return hour >= BEDTIME_HOUR || hour < WAKE_HOUR;
}

export function wakeElapsed(elapsed) {
  const totalHours = elapsed / SECONDS_PER_HOUR;
  const hour = totalHours % HOURS_PER_DAY;
  if (!isNight(hour)) return elapsed + DAYTIME_SLEEP_HOURS * SECONDS_PER_HOUR;
  const untilWake = (WAKE_HOUR - hour + HOURS_PER_DAY) % HOURS_PER_DAY;
  return (totalHours + untilWake) * SECONDS_PER_HOUR;
}
