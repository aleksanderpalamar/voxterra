import { carryableCount } from '../inventory/collect.js';
import { ANIMALS } from './species.js';

export const TendOutcome = Object.freeze({
  COLLECTED: 'collected',
  RESTING: 'resting',
  NO_SPACE: 'no-space',
});

export class ProduceLedger {
  constructor(lastTended = new Map()) {
    this.lastTended = lastTended;
  }

  tend(animal, inventory, strength, now) {
    const { product, restHours } = ANIMALS[animal.species];
    const last = this.lastTended.get(animal.id);
    if (last !== undefined && now - last < restHours) return TendOutcome.RESTING;
    if (carryableCount(inventory, product, 1, strength) < 1) return TendOutcome.NO_SPACE;
    inventory.add(product, 1);
    this.lastTended.set(animal.id, now);
    return TendOutcome.COLLECTED;
  }

  toJSON() {
    return Object.fromEntries(this.lastTended);
  }

  static fromJSON(data) {
    if (typeof data !== 'object' || data === null) return new ProduceLedger();
    const entries = Object.entries(data).filter(([, hour]) => Number.isFinite(hour));
    return new ProduceLedger(new Map(entries));
  }
}
