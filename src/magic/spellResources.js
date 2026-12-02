import { CharacterClass } from '../character/classes.js';
import { RestKind } from '../survival/rest.js';
import { ARCANE_RECOVERY_SLOTS, FAVORED_ENEMY_CASTS, spellcastingOf } from './spellcasting.js';
import { SpellSlots } from './spellSlots.js';
import { Spell } from './spells.js';

export const ArcaneRecovery = Object.freeze({ NONE: 'none', AVAILABLE: 'available', USED: 'used' });

export const RestRecovery = Object.freeze({ NONE: 'none', ARCANE_RECOVERY: 'arcane-recovery' });

export class SpellResources {
  constructor({ slots = 0, favoredMarks = 0, arcaneRecovery = ArcaneRecovery.NONE } = {}) {
    this.slots = new SpellSlots(slots);
    this.favoredMarks = favoredMarks;
    this.freeMarks = favoredMarks;
    this.arcaneRecovery = arcaneRecovery;
  }

  static forCharacter(character, spellIds) {
    return new SpellResources({
      slots: spellcastingOf(character.characterClass)?.slots ?? 0,
      favoredMarks: spellIds.includes(Spell.HUNTERS_MARK) ? FAVORED_ENEMY_CASTS : 0,
      arcaneRecovery: character.characterClass === CharacterClass.WIZARD ? ArcaneRecovery.AVAILABLE : ArcaneRecovery.NONE,
    });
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

  rested(kind) {
    if (kind === RestKind.LONG) this.restoreAll();
    if (kind === RestKind.SHORT) return this.recoverArcane();
    return RestRecovery.NONE;
  }

  restoreAll() {
    this.slots.restoreAll();
    this.freeMarks = this.favoredMarks;
    if (this.arcaneRecovery === ArcaneRecovery.USED) this.arcaneRecovery = ArcaneRecovery.AVAILABLE;
  }

  recoverArcane() {
    if (this.arcaneRecovery !== ArcaneRecovery.AVAILABLE || this.slots.recover(ARCANE_RECOVERY_SLOTS) === 0) return RestRecovery.NONE;
    this.arcaneRecovery = ArcaneRecovery.USED;
    return RestRecovery.ARCANE_RECOVERY;
  }
}
