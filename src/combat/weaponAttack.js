import { Ability } from '../character/abilities.js';
import { Luck, RollMode, attackOutcome, rollD20, rollDamage } from './rolls.js';
import { WeaponKind } from './weapons.js';

export const Hands = Object.freeze({
  ONE: 'one',
  TWO: 'two',
});

function attackAbility(weapon) {
  return weapon.kind === WeaponKind.RANGED ? Ability.DEXTERITY : Ability.STRENGTH;
}

function damageDice(weapon, hands) {
  return hands === Hands.TWO && weapon.versatile !== null ? weapon.versatile : weapon.damage;
}

export function attackProfile({ stats, training, weapon, hands, luck = Luck.NONE }) {
  const modifier = stats.modifiers[attackAbility(weapon)];
  const proficiency = training.includes(weapon.category) ? stats.proficiencyBonus : 0;
  return Object.freeze({
    attackBonus: modifier + proficiency,
    damage: damageDice(weapon, hands),
    damageModifier: modifier,
    damageType: weapon.damageType,
    luck,
  });
}

export function performAttack(profile, armorClass, roll, mode = RollMode.NORMAL) {
  const d20 = rollD20(roll, mode, profile.luck ?? Luck.NONE);
  const total = d20 + profile.attackBonus;
  const outcome = attackOutcome(d20, total, armorClass);
  return Object.freeze({
    d20,
    mode,
    total,
    armorClass,
    outcome,
    damage: rollDamage(roll, profile.damage, profile.damageModifier, outcome),
    damageType: profile.damageType,
  });
}
