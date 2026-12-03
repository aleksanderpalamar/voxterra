export const HOURS_PER_DAY = 24;
export const DAY_LENGTH_SECONDS = 24 * 60;
export const SECONDS_PER_HOUR = DAY_LENGTH_SECONDS / HOURS_PER_DAY;
export const START_HOUR = 8;

export const DayPhase = Object.freeze({
  DAWN: 'dawn',
  DAY: 'day',
  DUSK: 'dusk',
  NIGHT: 'night',
});

const PHASES = Object.freeze([
  Object.freeze({ phase: DayPhase.DAWN, from: 5, to: 7 }),
  Object.freeze({ phase: DayPhase.DAY, from: 7, to: 17 }),
  Object.freeze({ phase: DayPhase.DUSK, from: 17, to: 19 }),
]);

export function phaseOf(hour) {
  return PHASES.find(({ from, to }) => hour >= from && hour < to)?.phase ?? DayPhase.NIGHT;
}

export function formatClock(hour) {
  const minutes = Math.floor(hour * 60) % (HOURS_PER_DAY * 60);
  const pad = (value) => String(value).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

export class WorldClock {
  constructor(elapsed = START_HOUR * SECONDS_PER_HOUR) {
    this.elapsed = elapsed;
  }

  static fromSaved(elapsed) {
    return Number.isFinite(elapsed) && elapsed >= 0 ? new WorldClock(elapsed) : new WorldClock();
  }

  advance(dt) {
    if (dt > 0) this.elapsed += dt;
  }

  skipTo(elapsed) {
    if (elapsed > this.elapsed) this.elapsed = elapsed;
  }

  get hour() {
    return (this.elapsed / SECONDS_PER_HOUR) % HOURS_PER_DAY;
  }

  get day() {
    return Math.floor(this.elapsed / DAY_LENGTH_SECONDS) + 1;
  }

  get totalHours() {
    return this.elapsed / SECONDS_PER_HOUR;
  }

  get phase() {
    return phaseOf(this.hour);
  }

  snapshot() {
    return this.elapsed;
  }
}
