import { Ability } from '../character/abilities.js';
import { DamageType } from '../combat/damageTypes.js';

export const CastingTime = Object.freeze({
  ACTION: 'action',
  BONUS_ACTION: 'bonus-action',
});

export const Resolution = Object.freeze({
  RANGED_ATTACK: 'ranged-attack',
  MELEE_ATTACK: 'melee-attack',
  SAVE_SPHERE: 'save-sphere',
  SAVE_CUBE: 'save-cube',
  SAVE_CONE: 'save-cone',
  DARTS: 'darts',
  HEALING: 'healing',
  MARK: 'mark',
  ENSNARE: 'ensnare',
});

export const OnSave = Object.freeze({
  NO_DAMAGE: 'no-damage',
  HALF_DAMAGE: 'half-damage',
});

export const Spell = Object.freeze({
  FIRE_BOLT: 'fire-bolt',
  RAY_OF_FROST: 'ray-of-frost',
  ACID_SPLASH: 'acid-splash',
  SHOCKING_GRASP: 'shocking-grasp',
  CHILL_TOUCH: 'chill-touch',
  STARRY_WISP: 'starry-wisp',
  POISON_SPRAY: 'poison-spray',
  PRODUCE_FLAME: 'produce-flame',
  MAGIC_MISSILE: 'magic-missile',
  THUNDERWAVE: 'thunderwave',
  BURNING_HANDS: 'burning-hands',
  CURE_WOUNDS: 'cure-wounds',
  HUNTERS_MARK: 'hunters-mark',
  ENSNARING_STRIKE: 'ensnaring-strike',
});

function dice(count, sides, bonus = 0) {
  return Object.freeze({ count, sides, bonus });
}

function spell(id, name, level, fields) {
  return Object.freeze({ id, name, level, castingTime: CastingTime.ACTION, concentration: false, ...fields });
}

export const SPELLS = Object.freeze({
  [Spell.FIRE_BOLT]: spell(Spell.FIRE_BOLT, 'Fire Bolt', 0, {
    resolution: Resolution.RANGED_ATTACK, rangeFeet: 120, damage: dice(1, 10), damageType: DamageType.FIRE, color: 0xff7a2a,
  }),
  [Spell.RAY_OF_FROST]: spell(Spell.RAY_OF_FROST, 'Ray of Frost', 0, {
    resolution: Resolution.RANGED_ATTACK, rangeFeet: 60, damage: dice(1, 8), damageType: DamageType.COLD, color: 0x9fe6ff,
  }),
  [Spell.ACID_SPLASH]: spell(Spell.ACID_SPLASH, 'Acid Splash', 0, {
    resolution: Resolution.SAVE_SPHERE, rangeFeet: 60, areaFeet: 5, save: Ability.DEXTERITY, onSave: OnSave.NO_DAMAGE,
    damage: dice(1, 6), damageType: DamageType.ACID, color: 0x9ccf3a,
  }),
  [Spell.SHOCKING_GRASP]: spell(Spell.SHOCKING_GRASP, 'Shocking Grasp', 0, {
    resolution: Resolution.MELEE_ATTACK, rangeFeet: 5, damage: dice(1, 8), damageType: DamageType.LIGHTNING, color: 0x8fb8ff,
  }),
  [Spell.CHILL_TOUCH]: spell(Spell.CHILL_TOUCH, 'Chill Touch', 0, {
    resolution: Resolution.MELEE_ATTACK, rangeFeet: 5, damage: dice(1, 10), damageType: DamageType.NECROTIC, color: 0x7a5fa8,
  }),
  [Spell.STARRY_WISP]: spell(Spell.STARRY_WISP, 'Starry Wisp', 0, {
    resolution: Resolution.RANGED_ATTACK, rangeFeet: 60, damage: dice(1, 8), damageType: DamageType.RADIANT, color: 0xfff3a8,
  }),
  [Spell.POISON_SPRAY]: spell(Spell.POISON_SPRAY, 'Poison Spray', 0, {
    resolution: Resolution.RANGED_ATTACK, rangeFeet: 30, damage: dice(1, 12), damageType: DamageType.POISON, color: 0x6fbf3f,
  }),
  [Spell.PRODUCE_FLAME]: spell(Spell.PRODUCE_FLAME, 'Produce Flame', 0, {
    resolution: Resolution.RANGED_ATTACK, rangeFeet: 60, damage: dice(1, 8), damageType: DamageType.FIRE, color: 0xffb347,
  }),
  [Spell.MAGIC_MISSILE]: spell(Spell.MAGIC_MISSILE, 'Magic Missile', 1, {
    resolution: Resolution.DARTS, rangeFeet: 120, darts: 3, damage: dice(1, 4, 1), damageType: DamageType.FORCE, color: 0xc98bff,
  }),
  [Spell.THUNDERWAVE]: spell(Spell.THUNDERWAVE, 'Thunderwave', 1, {
    resolution: Resolution.SAVE_CUBE, areaFeet: 15, save: Ability.CONSTITUTION, onSave: OnSave.HALF_DAMAGE,
    damage: dice(2, 8), damageType: DamageType.THUNDER, color: 0x7fa8ff,
  }),
  [Spell.BURNING_HANDS]: spell(Spell.BURNING_HANDS, 'Burning Hands', 1, {
    resolution: Resolution.SAVE_CONE, areaFeet: 15, save: Ability.DEXTERITY, onSave: OnSave.HALF_DAMAGE,
    damage: dice(3, 6), damageType: DamageType.FIRE, color: 0xff6a1a,
  }),
  [Spell.CURE_WOUNDS]: spell(Spell.CURE_WOUNDS, 'Cure Wounds', 1, {
    resolution: Resolution.HEALING, rangeFeet: 0, healing: dice(2, 8), color: 0x7dffb0,
  }),
  [Spell.HUNTERS_MARK]: spell(Spell.HUNTERS_MARK, 'Hunter’s Mark', 1, {
    resolution: Resolution.MARK, castingTime: CastingTime.BONUS_ACTION, concentration: true, durationSeconds: 3600,
    rangeFeet: 90, damage: dice(1, 6), damageType: DamageType.FORCE, color: 0xff5a5a,
  }),
  [Spell.ENSNARING_STRIKE]: spell(Spell.ENSNARING_STRIKE, 'Ensnaring Strike', 1, {
    resolution: Resolution.ENSNARE, castingTime: CastingTime.BONUS_ACTION, concentration: true, durationSeconds: 60,
    save: Ability.STRENGTH, color: 0x4f9a3a,
  }),
});
