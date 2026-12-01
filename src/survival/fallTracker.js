import { FEET_PER_BLOCK } from '../world/scale.js';

const FEET_PER_DIE = 10;
const MAX_FALL_DICE = 20;

export function fallDamageDice(blocks) {
  return Math.min(MAX_FALL_DICE, Math.floor((blocks * FEET_PER_BLOCK) / FEET_PER_DIE));
}

export class FallTracker {
  constructor() {
    this.peak = null;
  }

  reset() {
    this.peak = null;
  }

  update({ y, grounded, inWater }) {
    if (!grounded && !inWater) {
      this.peak = Math.max(this.peak ?? y, y);
      return null;
    }
    if (this.peak === null) return null;
    const dice = fallDamageDice(this.peak - y);
    this.peak = null;
    return dice > 0 ? { dice, halved: inWater } : null;
  }
}
