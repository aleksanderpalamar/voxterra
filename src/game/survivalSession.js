import { exhaustionSpeedFactor } from '../survival/exhaustion.js';
import { FallTracker } from '../survival/fallTracker.js';
import { RestEvent, RestKind, RestRefusal, RestTracker } from '../survival/rest.js';
import { Condition } from '../survival/vitals.js';
import { Medium } from '../world/blockTypes.js';

export const DEATH_SAVE_INTERVAL = 6;
export const STABLE_WAKE_UNIT = 30;
export const RESPAWN_DELAY = 4;
export const NOTICE_SECONDS = 4;

const STABLE_WAKE_DIE = 4;
const FALL_DIE = 6;

export class SurvivalSession {
  constructor({ vitals, breath, player, roll, respawn, isAtCamp, onRest = () => {}, onDeath = () => {}, onDamage = () => {}, fall = new FallTracker(), rest = new RestTracker() }) {
    this.vitals = vitals;
    this.breath = breath;
    this.player = player;
    this.roll = roll;
    this.respawn = respawn;
    this.isAtCamp = isAtCamp;
    this.notice = null;
    this.noticeTimer = 0;
    this.onRest = onRest;
    this.onDeath = onDeath;
    this.onDamage = onDamage;
    this.fall = fall;
    this.rest = rest;
    this.lastDeath = null;
    this.restNotice = null;
    this.condition = vitals.condition;
    this.timer = 0;
    this.respawning = false;
  }

  canAct() {
    return this.vitals.condition === Condition.CONSCIOUS;
  }

  speedFactor(speedFeet) {
    return exhaustionSpeedFactor(this.vitals.exhaustion, speedFeet);
  }

  startRest(kind) {
    if (kind === RestKind.LONG && !this.isAtCamp()) {
      this.showNotice(RestRefusal.NO_CAMP);
      return false;
    }
    if (!this.vitals.canRest() || !this.rest.start(kind)) return false;
    this.notice = null;
    this.restNotice = kind === RestKind.SHORT ? this.vitals.shortRestBlocker() : null;
    return true;
  }

  showNotice(notice) {
    this.notice = notice;
    this.noticeTimer = NOTICE_SECONDS;
  }

  updateNotice(dt) {
    this.noticeTimer = Math.max(0, this.noticeTimer - dt);
    if (this.noticeTimer === 0) this.notice = null;
  }

  applyDamage(amount) {
    if (amount <= 0) return;
    this.vitals.takeDamage(amount);
    this.rest.cancel();
    this.syncCondition();
    this.onDamage(amount);
  }

  update(dt, { moving }) {
    this.syncCondition();
    this.updateNotice(dt);
    if (this.vitals.condition === Condition.DEAD) {
      this.updateDeath(dt);
      return;
    }
    this.updateFall();
    this.updateBreath(dt);
    this.updateRest(dt, moving);
    this.updateDowned(dt);
    this.syncCondition();
  }

  updateFall() {
    const { position, grounded } = this.player;
    const inWater = this.player.currentMedium() === Medium.WATER;
    const landing = this.fall.update({ y: position.y, grounded, inWater });
    if (landing === null) return;
    let damage = 0;
    for (let die = 0; die < landing.dice; die += 1) damage += this.roll(FALL_DIE);
    this.applyDamage(landing.halved ? Math.floor(damage / 2) : damage);
  }

  updateBreath(dt) {
    const submerged = this.player.headMedium() === Medium.WATER;
    const { exhaustionGained, exhaustionRecovered } = this.breath.update(dt, submerged);
    if (exhaustionGained > 0) this.vitals.gainExhaustion(exhaustionGained);
    if (exhaustionRecovered > 0) this.vitals.removeExhaustion(exhaustionRecovered);
  }

  updateRest(dt, moving) {
    const result = this.rest.update(dt, { moving });
    if (this.rest.active === null) this.restNotice = null;
    if (result?.event !== RestEvent.COMPLETED) return;
    if (result.kind === RestKind.SHORT) this.vitals.shortRest();
    if (result.kind === RestKind.LONG) this.vitals.longRest();
    this.onRest(result.kind);
  }

  updateDowned(dt) {
    const { condition } = this.vitals;
    if (condition !== Condition.UNCONSCIOUS && condition !== Condition.STABLE) return;
    this.timer -= dt;
    if (this.timer > 1e-9) return;
    if (condition === Condition.UNCONSCIOUS) {
      this.vitals.rollDeathSave();
      this.timer += DEATH_SAVE_INTERVAL;
      return;
    }
    this.vitals.wake();
  }

  syncCondition() {
    const { condition } = this.vitals;
    if (condition === this.condition) return;
    this.condition = condition;
    this.rest.cancel();
    if (condition === Condition.UNCONSCIOUS) this.timer = DEATH_SAVE_INTERVAL;
    if (condition === Condition.STABLE) this.timer = this.roll(STABLE_WAKE_DIE) * STABLE_WAKE_UNIT;
    if (condition === Condition.DEAD) this.recordDeath();
  }

  recordDeath() {
    const { x, y, z } = this.player.position;
    this.lastDeath = { x, y, z };
    this.timer = RESPAWN_DELAY;
    this.onDeath(this.lastDeath);
  }

  updateDeath(dt) {
    this.timer -= dt;
    if (this.timer > 1e-9 || this.respawning) return;
    this.respawning = true;
    Promise.resolve(this.respawn()).then(() => {
      this.vitals.respawn();
      this.fall.reset();
      this.breath.breathe();
      this.respawning = false;
      this.syncCondition();
    });
  }

  status() {
    return {
      ...this.vitals.snapshot(),
      condition: this.vitals.condition,
      deathSaves: this.vitals.deathSaves,
      breath: this.breath.status(),
      rest: this.rest.status(),
      restNotice: this.rest.active === null ? null : this.restNotice,
      hitDiceLeft: this.vitals.hitDiceLeft,
      notice: this.notice,
      respawnIn: this.vitals.condition === Condition.DEAD ? Math.max(0, this.timer) : null,
      wakeIn: this.vitals.condition === Condition.STABLE ? Math.max(0, this.timer) : null,
      lastDeath: this.lastDeath,
    };
  }
}
