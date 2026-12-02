import { DeathSaveResult, NO_DEATH_SAVES, addFailures, applyDeathSave } from './deathSaves.js';

export const Condition = Object.freeze({
  CONSCIOUS: 'conscious',
  UNCONSCIOUS: 'unconscious',
  STABLE: 'stable',
  DEAD: 'dead',
});

export const DamageOutcome = Object.freeze({
  HURT: 'hurt',
  ENDURED: 'endured',
  DOWNED: 'downed',
  KILLED: 'killed',
});

export const ShortRestBlocker = Object.freeze({
  FULL_HEALTH: 'full-health',
  NO_HIT_DICE: 'no-hit-dice',
});

const LETHAL_EXHAUSTION = 6;
const PENALTY_PER_EXHAUSTION = 2;
const MIN_HIT_DIE_HEALING = 1;
const SHORT_REST_DIVISOR = 2;

export class Vitals {
  constructor({ maxHitPoints, hitDie, hitDice, constitutionModifier, relentlessEndurance, roll }) {
    this.maxHitPoints = maxHitPoints;
    this.hitDie = hitDie;
    this.hitDice = hitDice;
    this.constitutionModifier = constitutionModifier;
    this.hasRelentlessEndurance = relentlessEndurance;
    this.roll = roll;
    this.respawn();
  }

  respawn() {
    this.hitPoints = this.maxHitPoints;
    this.temporaryHitPoints = 0;
    this.hitDiceSpent = 0;
    this.exhaustion = 0;
    this.relentlessUsed = false;
    this.condition = Condition.CONSCIOUS;
    this.deathSaves = NO_DEATH_SAVES;
  }

  restore({ hitPoints, temporaryHitPoints, hitDiceSpent, exhaustion, relentlessUsed }) {
    this.hitPoints = Math.min(Math.max(hitPoints, 1), this.maxHitPoints);
    this.temporaryHitPoints = temporaryHitPoints;
    this.hitDiceSpent = Math.min(hitDiceSpent, this.hitDice);
    this.exhaustion = Math.min(exhaustion, LETHAL_EXHAUSTION - 1);
    this.relentlessUsed = relentlessUsed;
    this.condition = Condition.CONSCIOUS;
    this.deathSaves = NO_DEATH_SAVES;
  }

  snapshot() {
    return {
      hitPoints: this.hitPoints,
      maxHitPoints: this.maxHitPoints,
      temporaryHitPoints: this.temporaryHitPoints,
      hitDiceSpent: this.hitDiceSpent,
      exhaustion: this.exhaustion,
      relentlessUsed: this.relentlessUsed,
    };
  }

  heal(amount) {
    if (this.condition !== Condition.CONSCIOUS || amount <= 0) return 0;
    const healed = Math.min(amount, this.maxHitPoints - this.hitPoints);
    this.hitPoints += healed;
    return healed;
  }

  grantTemporary(amount) {
    this.temporaryHitPoints = Math.max(this.temporaryHitPoints, amount);
  }

  takeDamage(amount) {
    if (this.condition === Condition.DEAD) return DamageOutcome.KILLED;
    const absorbed = Math.min(this.temporaryHitPoints, amount);
    this.temporaryHitPoints -= absorbed;
    const damage = amount - absorbed;
    if (this.hitPoints === 0) return this.damageWhileDown(damage);
    return this.damageWhileConscious(damage);
  }

  damageWhileConscious(damage) {
    if (damage < this.hitPoints) {
      this.hitPoints -= damage;
      return DamageOutcome.HURT;
    }
    const overflow = damage - this.hitPoints;
    if (overflow >= this.maxHitPoints) return this.die();
    if (this.hasRelentlessEndurance && !this.relentlessUsed) {
      this.relentlessUsed = true;
      this.hitPoints = 1;
      return DamageOutcome.ENDURED;
    }
    this.hitPoints = 0;
    this.condition = Condition.UNCONSCIOUS;
    this.deathSaves = NO_DEATH_SAVES;
    return DamageOutcome.DOWNED;
  }

  damageWhileDown(damage) {
    if (damage === 0) return DamageOutcome.DOWNED;
    if (damage >= this.maxHitPoints) return this.die();
    this.condition = Condition.UNCONSCIOUS;
    return this.applySaves(addFailures(this.deathSaves, 1));
  }

  rollDeathSave() {
    if (this.condition !== Condition.UNCONSCIOUS) return null;
    const penalty = this.exhaustion * PENALTY_PER_EXHAUSTION;
    return this.applySaves(applyDeathSave(this.deathSaves, this.roll(20), penalty));
  }

  applySaves({ saves, result }) {
    this.deathSaves = saves;
    switch (result) {
      case DeathSaveResult.DEAD:
        return this.die();
      case DeathSaveResult.STABLE:
        this.condition = Condition.STABLE;
        this.deathSaves = NO_DEATH_SAVES;
        return DamageOutcome.DOWNED;
      case DeathSaveResult.REVIVED:
        this.wake();
        return DamageOutcome.HURT;
      default:
        return DamageOutcome.DOWNED;
    }
  }

  wake() {
    if (this.condition === Condition.DEAD) return;
    this.hitPoints = Math.max(this.hitPoints, 1);
    this.condition = Condition.CONSCIOUS;
    this.deathSaves = NO_DEATH_SAVES;
  }

  die() {
    this.hitPoints = 0;
    this.temporaryHitPoints = 0;
    this.condition = Condition.DEAD;
    return DamageOutcome.KILLED;
  }

  gainExhaustion(levels) {
    this.exhaustion = Math.min(this.exhaustion + levels, LETHAL_EXHAUSTION);
    return this.exhaustion >= LETHAL_EXHAUSTION ? this.die() : DamageOutcome.HURT;
  }

  removeExhaustion(levels) {
    this.exhaustion = Math.max(0, this.exhaustion - levels);
  }

  canRest() {
    return this.condition === Condition.CONSCIOUS && this.hitPoints >= 1;
  }

  get hitDiceLeft() {
    return this.hitDice - this.hitDiceSpent;
  }

  shortRestBlocker() {
    if (this.hitPoints >= this.maxHitPoints) return ShortRestBlocker.FULL_HEALTH;
    if (this.hitDiceLeft === 0) return ShortRestBlocker.NO_HIT_DICE;
    return null;
  }

  shortRest() {
    if (!this.canRest() || this.shortRestBlocker() !== null) return 0;
    this.hitDiceSpent += 1;
    const healing = Math.max(MIN_HIT_DIE_HEALING, Math.floor((this.roll(this.hitDie) + this.constitutionModifier) / SHORT_REST_DIVISOR));
    const before = this.hitPoints;
    this.hitPoints = Math.min(this.maxHitPoints, this.hitPoints + healing);
    return this.hitPoints - before;
  }

  longRest() {
    if (!this.canRest()) return;
    this.hitPoints = this.maxHitPoints;
    this.hitDiceSpent = 0;
    this.temporaryHitPoints = 0;
    this.relentlessUsed = false;
    this.removeExhaustion(1);
  }
}
