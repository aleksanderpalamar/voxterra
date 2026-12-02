import { WeaponCategory } from '../character/classes.js';
import { Item } from '../inventory/items.js';
import { DamageType } from './damageTypes.js';

export const WeaponKind = Object.freeze({
  MELEE: 'melee',
  RANGED: 'ranged',
});

export { DamageType };

export const Mastery = Object.freeze({
  SAP: 'sap',
  SLOW: 'slow',
  TOPPLE: 'topple',
});

const MELEE_REACH_FEET = 5;

function dice(count, sides) {
  return Object.freeze({ count, sides });
}

export const QUARTERSTAFF = Object.freeze({
  name: 'Quarterstaff',
  category: WeaponCategory.SIMPLE,
  kind: WeaponKind.MELEE,
  damage: dice(1, 6),
  versatile: dice(1, 8),
  damageType: DamageType.BLUDGEONING,
  reachFeet: MELEE_REACH_FEET,
  mastery: Mastery.TOPPLE,
});

export const LONGSWORD = Object.freeze({
  name: 'Longsword',
  category: WeaponCategory.MARTIAL,
  kind: WeaponKind.MELEE,
  damage: dice(1, 8),
  versatile: dice(1, 10),
  damageType: DamageType.SLASHING,
  reachFeet: MELEE_REACH_FEET,
  mastery: Mastery.SAP,
});

export const BATTLEAXE = Object.freeze({
  name: 'Battleaxe',
  category: WeaponCategory.MARTIAL,
  kind: WeaponKind.MELEE,
  damage: dice(1, 8),
  versatile: dice(1, 10),
  damageType: DamageType.SLASHING,
  reachFeet: MELEE_REACH_FEET,
  mastery: Mastery.TOPPLE,
});

export const LONGBOW = Object.freeze({
  name: 'Longbow',
  category: WeaponCategory.MARTIAL,
  kind: WeaponKind.RANGED,
  damage: dice(1, 8),
  versatile: null,
  damageType: DamageType.PIERCING,
  range: Object.freeze({ normalFeet: 150, longFeet: 600 }),
  mastery: Mastery.SLOW,
});

const ITEM_WEAPONS = Object.freeze({
  [Item.ARCANE_STAFF]: QUARTERSTAFF,
  [Item.DRUIDIC_STAFF]: QUARTERSTAFF,
  [Item.LONGSWORD]: LONGSWORD,
  [Item.BATTLEAXE]: BATTLEAXE,
  [Item.LONGBOW]: LONGBOW,
});

export function weaponOfItem(item) {
  return ITEM_WEAPONS[item] ?? null;
}
