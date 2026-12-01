export const RUSH_SETTINGS = Object.freeze({
  duration: 6,
  speedMultiplier: 2,
});

export class AdrenalineRush {
  constructor({ uses, settings = RUSH_SETTINGS }) {
    this.maxUses = uses;
    this.usesLeft = uses;
    this.settings = settings;
    this.activeRemaining = 0;
  }

  get speedMultiplier() {
    return this.activeRemaining > 0 ? this.settings.speedMultiplier : 1;
  }

  activate() {
    if (this.activeRemaining > 0 || this.usesLeft === 0) return false;
    this.activeRemaining = this.settings.duration;
    this.usesLeft -= 1;
    return true;
  }

  update(dt) {
    this.activeRemaining = Math.max(0, this.activeRemaining - dt);
  }

  restore() {
    this.usesLeft = this.maxUses;
  }

  status() {
    return { usesLeft: this.usesLeft, maxUses: this.maxUses, activeRemaining: this.activeRemaining };
  }
}
