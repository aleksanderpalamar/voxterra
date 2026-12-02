export class SpellSlots {
  constructor(max) {
    this.max = max;
    this.available = max;
  }

  spend() {
    if (this.available === 0) return false;
    this.available -= 1;
    return true;
  }

  recover(count) {
    const recovered = Math.min(count, this.max - this.available);
    this.available += recovered;
    return recovered;
  }

  restoreAll() {
    this.available = this.max;
  }
}
