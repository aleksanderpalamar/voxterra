import { Species } from '../character/species.js';
import { Item } from './items.js';

const SUBCLASS_WEAPONS = Object.freeze({
  evoker: Item.ARCANE_STAFF,
  'circle-of-the-land': Item.DRUIDIC_STAFF,
  hunter: Item.LONGBOW,
  champion: Item.LONGSWORD,
});

const SPECIES_WEAPONS = Object.freeze({
  [Species.DWARF]: Object.freeze({ [Item.LONGSWORD]: Item.BATTLEAXE }),
});

export function classWeaponOf({ species, subclass }) {
  const weapon = SUBCLASS_WEAPONS[subclass] ?? null;
  return SPECIES_WEAPONS[species]?.[weapon] ?? weapon;
}
