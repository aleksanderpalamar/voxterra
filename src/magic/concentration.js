export class Concentration {
  constructor() {
    this.spell = null;
    this.target = null;
    this.remaining = 0;
  }

  get active() {
    return this.spell !== null;
  }

  begin(spell, target) {
    this.spell = spell;
    this.target = target;
    this.remaining = spell.durationSeconds;
  }

  end() {
    const ended = this.spell;
    this.spell = null;
    this.target = null;
    this.remaining = 0;
    return ended;
  }

  holds(spellId, position) {
    if (this.spell?.id !== spellId || this.target === null) return false;
    return this.target.x === position.x && this.target.y === position.y && this.target.z === position.z;
  }

  update(dt) {
    if (!this.active) return;
    this.remaining -= dt;
    if (this.remaining <= 0) this.end();
  }
}
