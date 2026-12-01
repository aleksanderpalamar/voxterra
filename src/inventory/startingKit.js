import { Inventory } from './inventory.js';
import { Item } from './items.js';

export const KitEdition = Object.freeze({
  CAMPFIRE_ONLY: 'campfire-only',
  WITH_CLASS_WEAPON: 'with-class-weapon',
});

export function startingShortcuts(weapon) {
  return weapon === null ? [Item.CAMPFIRE] : [Item.CAMPFIRE, weapon];
}

export function createStartingInventory(weapon) {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  if (weapon !== null) inventory.add(weapon, 1);
  return inventory;
}

export function grantClassWeapon(inventory, shortcuts, weapon) {
  if (weapon === null || inventory.count(weapon) > 0) return shortcuts;
  if (inventory.add(weapon, 1) === 0) return shortcuts;
  const free = shortcuts.indexOf(null);
  if (free === -1) return shortcuts;
  return shortcuts.map((entry, index) => (index === free ? weapon : entry));
}

export function openingKit(saved, weapon) {
  if (saved === null) return { inventory: createStartingInventory(weapon), stashes: [], shortcuts: startingShortcuts(weapon) };
  const inventory = Inventory.fromSnapshot(saved.inventory);
  const legacyKit = saved.kit === KitEdition.CAMPFIRE_ONLY;
  return {
    inventory,
    stashes: saved.stashes.map((stash) => ({ ...stash })),
    shortcuts: legacyKit ? grantClassWeapon(inventory, saved.hotbar, weapon) : saved.hotbar,
  };
}
