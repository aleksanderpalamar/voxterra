const SECONDS_PER_MINUTE = 60;
const MIN_BREATH_SECONDS = 30;
const ROUND_SECONDS = 6;

export function breathCapacity(constitutionModifier) {
  return Math.max(MIN_BREATH_SECONDS, (1 + constitutionModifier) * SECONDS_PER_MINUTE);
}

export class BreathTracker {
  constructor({ capacity }) {
    this.capacity = capacity;
    this.remaining = capacity;
    this.submerged = false;
    this.suffocationTime = 0;
    this.suffocationExhaustion = 0;
  }

  update(dt, submerged) {
    this.submerged = submerged;
    if (!submerged) return this.breathe();
    const breathSpent = Math.min(dt, this.remaining);
    this.remaining -= breathSpent;
    if (this.remaining > 0) return { exhaustionGained: 0, exhaustionRecovered: 0 };
    const roundsBefore = Math.floor(this.suffocationTime / ROUND_SECONDS);
    this.suffocationTime += dt - breathSpent;
    const gained = Math.floor(this.suffocationTime / ROUND_SECONDS) - roundsBefore;
    this.suffocationExhaustion += gained;
    return { exhaustionGained: gained, exhaustionRecovered: 0 };
  }

  breathe() {
    const recovered = this.suffocationExhaustion;
    this.remaining = this.capacity;
    this.suffocationTime = 0;
    this.suffocationExhaustion = 0;
    return { exhaustionGained: 0, exhaustionRecovered: recovered };
  }

  snapshot() {
    return { suffocationExhaustion: this.suffocationExhaustion };
  }

  restore({ suffocationExhaustion = 0 }) {
    this.suffocationExhaustion = suffocationExhaustion;
  }

  status() {
    return {
      remaining: this.remaining,
      capacity: this.capacity,
      submerged: this.submerged,
      suffocating: this.submerged && this.remaining === 0,
    };
  }
}
