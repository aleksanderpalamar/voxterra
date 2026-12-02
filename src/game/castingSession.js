import { Ability } from '../character/abilities.js';
import { CharacterClass } from '../character/classes.js';
import { CombatReport } from '../combat/combatReport.js';
import { ImpactKind } from '../combat/projectiles.js';
import { AttackOutcome, RollMode, rollDice } from '../combat/rolls.js';
import { concentrationDC, rollSave } from '../combat/savingThrow.js';
import { VisualKind } from '../effects/effectDirector.js';
import { Concentration } from '../magic/concentration.js';
import { ARCANE_RECOVERY_SLOTS, FAVORED_ENEMY_CASTS, castableSpells, spellStats, spellcastingOf } from '../magic/spellcasting.js';
import { SpellSlots } from '../magic/spellSlots.js';
import { CastingTime, Resolution, SPELLS, Spell } from '../magic/spells.js';
import { RestKind } from '../survival/rest.js';
import { WeaponKind, weaponOfItem } from '../combat/weapons.js';
import { classWeaponOf } from '../inventory/classWeapons.js';
import { CastOutcome, SPELL_HANDLERS, explodeSphere } from './spellEffects.js';

export const WEAPON_OPTION = 'weapon';

function hasRangedWeapon(character) {
  return weaponOfItem(classWeaponOf(character))?.kind === WeaponKind.RANGED;
}

export const ArcaneRecovery = Object.freeze({ NONE: 'none', AVAILABLE: 'available', USED: 'used' });

const DUMMY_STRENGTH_SAVE = 0;

export class CastingSession {
  constructor({ targets, projectiles, roll, clocks, heal = () => 0, isHurt = () => true, onReport = () => {}, onStatus = () => {}, onCast = () => {}, onVisual = () => {} }) {
    Object.assign(this, { targets, projectiles, roll, clocks, heal, isHurt, onReport, onStatus, onCast, onVisual });
    this.spellIds = [];
    this.options = [];
    this.index = 0;
    this.caster = null;
    this.slots = new SpellSlots(0);
    this.freeMarks = 0;
    this.arcaneRecovery = ArcaneRecovery.NONE;
    this.concentration = new Concentration();
    this.primed = null;
    this.constitutionSave = 0;
  }

  prepare(character, stats) {
    const casting = spellcastingOf(character.characterClass);
    this.spellIds = castableSpells(character);
    this.options = hasRangedWeapon(character) && this.spellIds.length > 0 ? [WEAPON_OPTION, ...this.spellIds] : this.spellIds;
    this.index = 0;
    this.caster = spellStats(stats, character.characterClass);
    this.slots = new SpellSlots(casting?.slots ?? 0);
    this.freeMarks = this.spellIds.includes(Spell.HUNTERS_MARK) ? FAVORED_ENEMY_CASTS : 0;
    this.arcaneRecovery = character.characterClass === CharacterClass.WIZARD ? ArcaneRecovery.AVAILABLE : ArcaneRecovery.NONE;
    this.constitutionSave = stats.savingThrows[Ability.CONSTITUTION];
    this.concentration.end();
    this.primed = null;
    this.targets.setEffects({ modeAgainst: (position) => this.modeAgainst(position), onWeaponHit: (position, result) => this.onWeaponHit(position, result) });
    this.publish();
  }

  get selection() {
    return this.options[this.index] ?? null;
  }

  get active() {
    return SPELLS[this.selection] ?? null;
  }

  cycle() {
    if (this.options.length === 0) return;
    this.index = (this.index + 1) % this.options.length;
    this.publish();
  }

  canPay(spell) {
    if (spell.level === 0) return true;
    if (spell.id === Spell.HUNTERS_MARK && this.freeMarks > 0) return true;
    return this.slots.available > 0;
  }

  pay(spell) {
    if (spell.level === 0) return;
    if (spell.id === Spell.HUNTERS_MARK && this.freeMarks > 0) this.freeMarks -= 1;
    else this.slots.spend();
  }

  cast(viewer, body) {
    const spell = this.active;
    if (spell === null || this.caster === null) return false;
    if (!this.canPay(spell)) {
      this.onReport({ kind: CombatReport.NO_SLOT, spell });
      return true;
    }
    const clock = spell.castingTime === CastingTime.BONUS_ACTION ? this.clocks.bonus : this.clocks.action;
    if (!clock.ready) return true;
    this.resolve(spell, clock, this.context(viewer, body));
    return true;
  }

  resolve(spell, clock, ctx) {
    const outcome = SPELL_HANDLERS[spell.resolution](ctx, spell);
    if (outcome === CastOutcome.NOT_CAST) return;
    this.onCast();
    if (outcome === CastOutcome.PRIMED) this.primed = spell;
    if (outcome === CastOutcome.CAST) {
      clock.spend();
      this.pay(spell);
    }
    if (this.options[0] === WEAPON_OPTION) this.index = 0;
    this.publish();
  }

  context(viewer = null, body = null) {
    return {
      viewer, body, caster: this.caster, targets: this.targets, projectiles: this.projectiles, roll: this.roll, visual: this.onVisual,
      report: this.onReport, heal: this.heal, isHurt: this.isHurt,
      concentrate: (spell, target) => this.concentration.begin(spell, target),
      isRestrained: (position) => this.concentration.holds(Spell.ENSNARING_STRIKE, position),
    };
  }

  impact({ kind, projectile, block }) {
    const { spell, caster, visualOnly } = projectile.payload;
    if (spell.resolution !== Resolution.SAVE_SPHERE) this.onVisual({ kind: VisualKind.IMPACT, spell: spell.id, at: { ...projectile.position } });
    if (visualOnly) return;
    if (spell.resolution === Resolution.SAVE_SPHERE) {
      explodeSphere(this.context(), spell, projectile.position);
      return;
    }
    if (kind !== ImpactKind.BLOCK || !this.targets.isDummy(block)) return;
    const profile = { attackBonus: caster.attackBonus, damage: spell.damage, damageModifier: 0, damageType: spell.damageType };
    this.onReport({ kind: CombatReport.ATTACK, spell, ...this.targets.spellAttack(profile, block) });
  }

  modeAgainst(position) {
    return this.concentration.holds(Spell.ENSNARING_STRIKE, position) ? RollMode.ADVANTAGE : RollMode.NORMAL;
  }

  onWeaponHit(position, result) {
    return [this.markDamage(position, result), this.triggerEnsnare(position)].filter((extra) => extra !== null);
  }

  markDamage(position, result) {
    if (!this.concentration.holds(Spell.HUNTERS_MARK, position)) return null;
    const spell = SPELLS[Spell.HUNTERS_MARK];
    const multiplier = result.outcome === AttackOutcome.CRITICAL ? 2 : 1;
    return { label: spell.name, damage: rollDice(this.roll, spell.damage, multiplier), damageType: spell.damageType };
  }

  triggerEnsnare(position) {
    const spell = this.primed;
    if (spell === null || !this.canPay(spell)) return null;
    this.primed = null;
    this.pay(spell);
    const save = rollSave(this.roll, DUMMY_STRENGTH_SAVE, this.caster.saveDC);
    if (!save.success) {
      this.concentration.begin(spell, position);
      this.onVisual({ kind: VisualKind.ENSNARE, spell: spell.id, target: position });
    }
    this.publish();
    return { label: spell.name, note: save.success ? `resistiu (${save.total} vs CD ${save.dc})` : `preso! (${save.total} vs CD ${save.dc})` };
  }

  casterDamaged(amount) {
    if (!this.concentration.active || amount <= 0) return;
    const save = rollSave(this.roll, this.constitutionSave, concentrationDC(amount));
    if (save.success) return;
    this.onReport({ kind: CombatReport.CONCENTRATION_LOST, spell: this.concentration.end(), save });
    this.publish();
  }

  rested(kind) {
    if (kind === RestKind.LONG) this.restoreAll();
    if (kind === RestKind.SHORT) this.recoverArcane();
    this.publish();
  }

  restoreAll() {
    this.slots.restoreAll();
    this.freeMarks = this.spellIds.includes(Spell.HUNTERS_MARK) ? FAVORED_ENEMY_CASTS : 0;
    if (this.arcaneRecovery === ArcaneRecovery.USED) this.arcaneRecovery = ArcaneRecovery.AVAILABLE;
  }

  recoverArcane() {
    if (this.arcaneRecovery !== ArcaneRecovery.AVAILABLE || this.slots.recover(ARCANE_RECOVERY_SLOTS) === 0) return;
    this.arcaneRecovery = ArcaneRecovery.USED;
    this.onReport({ kind: CombatReport.ARCANE_RECOVERY });
  }

  update(dt) {
    const wasConcentrating = this.concentration.active;
    this.concentration.update(dt);
    if (wasConcentrating && !this.concentration.active) this.publish();
  }

  status() {
    if (this.options.length === 0) return null;
    return { spell: this.active, slots: this.slots.available, maxSlots: this.slots.max, freeMarks: this.freeMarks, concentration: this.concentration.spell, primed: this.primed };
  }

  publish() {
    this.onStatus(this.status());
  }
}
