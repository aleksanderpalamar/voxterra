export const RestKind = Object.freeze({
  SHORT: 'short',
  LONG: 'long',
});

export const RestEvent = Object.freeze({
  RESTING: 'resting',
  COMPLETED: 'completed',
  INTERRUPTED: 'interrupted',
});

export const RestRefusal = Object.freeze({
  NO_CAMP: 'no-camp',
});

export const REST_DURATIONS = Object.freeze({
  [RestKind.SHORT]: 30,
  [RestKind.LONG]: 120,
});

export class RestTracker {
  constructor() {
    this.active = null;
    this.elapsed = 0;
  }

  start(kind) {
    if (this.active !== null) return false;
    this.active = kind;
    this.elapsed = 0;
    return true;
  }

  cancel() {
    if (this.active === null) return false;
    this.active = null;
    return true;
  }

  update(dt, { moving }) {
    if (this.active === null) return null;
    const kind = this.active;
    if (moving) {
      this.active = null;
      return { event: RestEvent.INTERRUPTED, kind };
    }
    this.elapsed += dt;
    if (this.elapsed < REST_DURATIONS[kind]) return { event: RestEvent.RESTING, kind };
    this.active = null;
    return { event: RestEvent.COMPLETED, kind };
  }

  status() {
    if (this.active === null) return null;
    return { kind: this.active, remaining: REST_DURATIONS[this.active] - this.elapsed };
  }
}
