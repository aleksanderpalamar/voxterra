export const RUSH_SETTINGS = Object.freeze({
  duration: 6,
  speedMultiplier: 2,
  recharge: 60,
});

export class AdrenalineRush {
  constructor({ uses, settings = RUSH_SETTINGS }) {
    this.maxUses = uses;
    this.settings = settings;
    this.activeRemaining = 0;
    this.recharges = [];
  }

  get usesLeft() {
    return this.maxUses - this.recharges.length;
  }

  get speedMultiplier() {
    return this.activeRemaining > 0 ? this.settings.speedMultiplier : 1;
  }

  activate() {
    if (this.activeRemaining > 0 || this.usesLeft === 0) return false;
    this.activeRemaining = this.settings.duration;
    this.recharges.push(this.settings.recharge);
    return true;
  }

  update(dt) {
    this.activeRemaining = Math.max(0, this.activeRemaining - dt);
    this.recharges = this.recharges.map((remaining) => remaining - dt).filter((remaining) => remaining > 0);
  }

  status() {
    return {
      usesLeft: this.usesLeft,
      maxUses: this.maxUses,
      activeRemaining: this.activeRemaining,
      rechargeRemaining: this.recharges.length > 0 ? Math.min(...this.recharges) : 0,
    };
  }
}
