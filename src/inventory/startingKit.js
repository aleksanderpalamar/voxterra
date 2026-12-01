import { Inventory } from './inventory.js';
import { Item } from './items.js';

export const KitEdition = Object.freeze({
  CAMPFIRE_ONLY: 1,
  CLASS_WEAPON: 2,
  TRAINING_DUMMY: 3,
});

export const CURRENT_KIT = KitEdition.TRAINING_DUMMY;

const KIT_UPGRADES = Object.freeze([
  Object.freeze({ edition: KitEdition.CLASS_WEAPON, items: (weapon) => (weapon === null ? [] : [weapon]) }),
  Object.freeze({ edition: KitEdition.TRAINING_DUMMY, items: () => [Item.TRAINING_DUMMY] }),
]);

function itemsSince(edition, weapon) {
  return KIT_UPGRADES.filter((upgrade) => upgrade.edition > edition).flatMap((upgrade) => upgrade.items(weapon));
}

export function isKitEdition(value) {
  return Object.values(KitEdition).includes(value);
}

export function startingShortcuts(weapon) {
  return [Item.CAMPFIRE, ...itemsSince(KitEdition.CAMPFIRE_ONLY, weapon)];
}

export function createStartingInventory(weapon) {
  const inventory = new Inventory({ hasBag: true });
  startingShortcuts(weapon).forEach((item) => inventory.add(item, 1));
  return inventory;
}

export function grantItem(inventory, shortcuts, item) {
  if (inventory.count(item) > 0) return shortcuts;
  if (inventory.add(item, 1) === 0) return shortcuts;
  const free = shortcuts.indexOf(null);
  if (free === -1) return shortcuts;
  return shortcuts.map((entry, index) => (index === free ? item : entry));
}

export function openingKit(saved, weapon) {
  if (saved === null) return { inventory: createStartingInventory(weapon), stashes: [], shortcuts: startingShortcuts(weapon) };
  const inventory = Inventory.fromSnapshot(saved.inventory);
  const missing = itemsSince(saved.kit ?? CURRENT_KIT, weapon);
  return {
    inventory,
    stashes: saved.stashes.map((stash) => ({ ...stash })),
    shortcuts: missing.reduce((shortcuts, item) => grantItem(inventory, shortcuts, item), [...saved.hotbar]),
  };
}
