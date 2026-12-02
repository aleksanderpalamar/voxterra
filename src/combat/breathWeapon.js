import { Ability } from '../character/abilities.js';
import { OnSave } from '../magic/spells.js';

export const BreathShape = Object.freeze({
  CONE: 'cone',
  LINE: 'line',
});

export const BREATH_AREAS = Object.freeze({
  [BreathShape.CONE]: Object.freeze({ lengthFeet: 15, widthFeet: null }),
  [BreathShape.LINE]: Object.freeze({ lengthFeet: 30, widthFeet: 5 }),
});

const DAMAGE_DIE = 10;
const UPGRADE_LEVELS = Object.freeze([5, 11, 17]);

export function breathDice(level) {
  return Object.freeze({ count: 1 + UPGRADE_LEVELS.filter((threshold) => level >= threshold).length, sides: DAMAGE_DIE, bonus: 0 });
}

export function breathSaveDC(stats) {
  return 8 + stats.modifiers[Ability.CONSTITUTION] + stats.proficiencyBonus;
}

export function breathAction(damageType, level) {
  return Object.freeze({
    id: 'breath-weapon',
    name: 'Breath Weapon',
    damage: breathDice(level),
    damageType,
    save: Ability.DEXTERITY,
    onSave: OnSave.HALF_DAMAGE,
  });
}

export class BreathUses {
  constructor(max) {
    this.max = max;
    this.available = max;
  }

  spend() {
    if (this.available === 0) return false;
    this.available -= 1;
    return true;
  }

  restore() {
    this.available = this.max;
  }
}
