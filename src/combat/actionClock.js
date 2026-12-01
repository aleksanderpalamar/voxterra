export const ACTION_COOLDOWN = 1.5;

const EPSILON = 1e-9;

export class ActionClock {
  constructor(cooldown = ACTION_COOLDOWN) {
    this.cooldown = cooldown;
    this.remaining = 0;
  }

  get ready() {
    return this.remaining === 0;
  }

  spend() {
    if (!this.ready) return false;
    this.remaining = this.cooldown;
    return true;
  }

  update(dt) {
    const remaining = this.remaining - dt;
    this.remaining = remaining > EPSILON ? remaining : 0;
  }
}
