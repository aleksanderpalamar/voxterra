import { Passage, STRAIGHT_ROUTES } from './passage.js';

export const RETRY_SECONDS = 5;

export const Journey = Object.freeze({
  MOVING: 'moving',
  WAITING: 'waiting',
});

export const Recovery = Object.freeze({
  DETOUR: 'detour',
  WAIT: 'wait',
  SKIP: 'skip',
});

export class Wayfinder {
  constructor(navigator = STRAIGHT_ROUTES) {
    this.navigator = navigator;
    this.journey = Journey.MOVING;
    this.pending = [];
    this.retryIn = 0;
    this.detoured = false;
  }

  get waiting() {
    return this.journey === Journey.WAITING;
  }

  reset() {
    this.journey = Journey.MOVING;
    this.pending = [];
    this.detoured = false;
  }

  wait(route) {
    this.journey = Journey.WAITING;
    this.pending = [...route];
    this.retryIn = RETRY_SECONDS;
  }

  passedWaypoint() {
    this.detoured = false;
  }

  retry(dt, position) {
    if (!this.waiting) return null;
    this.retryIn -= dt;
    if (this.retryIn > 0) return null;
    const result = this.navigator.refine(position, this.pending);
    if (result.passage === Passage.BLOCKED) {
      this.retryIn = RETRY_SECONDS;
      return null;
    }
    this.reset();
    return result.route;
  }

  recover(position, route) {
    const result = this.navigator.refine(position, route);
    if (result.passage === Passage.UNCHECKED) return Object.freeze({ recovery: Recovery.SKIP, route });
    if (result.passage === Passage.OPEN && !this.detoured) {
      this.detoured = true;
      return Object.freeze({ recovery: Recovery.DETOUR, route: result.route });
    }
    this.wait(route);
    return Object.freeze({ recovery: Recovery.WAIT, route: [] });
  }
}
