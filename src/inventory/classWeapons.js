import { Item } from './items.js';

const SUBCLASS_WEAPONS = Object.freeze({
  evoker: Item.ARCANE_STAFF,
  'circle-of-the-land': Item.DRUIDIC_STAFF,
  hunter: Item.LONGBOW,
  champion: Item.LONGSWORD,
});

export function classWeaponOf(subclass) {
  return SUBCLASS_WEAPONS[subclass] ?? null;
}
