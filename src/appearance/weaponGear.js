import { Item } from '../inventory/items.js';
import { Gear } from './classOutfits.js';

const WEAPON_GEAR = Object.freeze({
  [Item.ARCANE_STAFF]: Gear.STAFF,
  [Item.DRUIDIC_STAFF]: Gear.GNARLED_STAFF,
  [Item.LONGBOW]: Gear.BOW,
  [Item.LONGSWORD]: Gear.SWORD,
  [Item.BATTLEAXE]: Gear.BATTLEAXE,
});

export const NO_EQUIPMENT = Object.freeze({ held: null, stowed: Object.freeze([]) });

export function gearOfItem(item) {
  return WEAPON_GEAR[item] ?? null;
}

export function equippedGear({ held, carried }) {
  const stowed = carried.filter((item) => item !== held).map(gearOfItem).filter((gear) => gear !== null);
  return Object.freeze({ held: held === null ? null : gearOfItem(held), stowed: Object.freeze(stowed) });
}

export function sameEquipment(first, second) {
  if (first.held !== second.held || first.stowed.length !== second.stowed.length) return false;
  return first.stowed.every((gear, index) => gear === second.stowed[index]);
}
