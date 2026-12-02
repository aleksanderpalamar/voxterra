import { Inventory } from './inventory.js';
import { ARROW_STACK, Item } from './items.js';

export const KitEdition = Object.freeze({
  CAMPFIRE_ONLY: 1,
  CLASS_WEAPON: 2,
  TRAINING_DUMMY: 3,
  ARROWS: 4,
});

export const CURRENT_KIT = KitEdition.ARROWS;

export const Shortcut = Object.freeze({
  ASSIGN: 'assign',
  NONE: 'none',
});

function grant(item, count = 1, shortcut = Shortcut.ASSIGN) {
  return Object.freeze({ item, count, shortcut });
}

const KIT_UPGRADES = Object.freeze([
  Object.freeze({ edition: KitEdition.CLASS_WEAPON, grants: (weapon) => (weapon === null ? [] : [grant(weapon)]) }),
  Object.freeze({ edition: KitEdition.TRAINING_DUMMY, grants: () => [grant(Item.TRAINING_DUMMY)] }),
  Object.freeze({ edition: KitEdition.ARROWS, grants: (weapon) => (weapon === Item.LONGBOW ? [grant(Item.ARROWS, ARROW_STACK, Shortcut.NONE)] : []) }),
]);

function grantsSince(edition, weapon) {
  return KIT_UPGRADES.filter((upgrade) => upgrade.edition > edition).flatMap((upgrade) => upgrade.grants(weapon));
}

const STARTING_GRANTS = (weapon) => [grant(Item.CAMPFIRE), ...grantsSince(KitEdition.CAMPFIRE_ONLY, weapon)];

export function isKitEdition(value) {
  return Object.values(KitEdition).includes(value);
}

export function startingShortcuts(weapon) {
  return STARTING_GRANTS(weapon).filter(({ shortcut }) => shortcut === Shortcut.ASSIGN).map(({ item }) => item);
}

export function createStartingInventory(weapon) {
  const inventory = new Inventory({ hasBag: true });
  STARTING_GRANTS(weapon).forEach(({ item, count }) => inventory.add(item, count));
  return inventory;
}

export function grantItem(inventory, shortcuts, { item, count, shortcut }) {
  if (inventory.count(item) > 0) return shortcuts;
  if (inventory.add(item, count) === 0) return shortcuts;
  const free = shortcuts.indexOf(null);
  if (shortcut === Shortcut.NONE || free === -1) return shortcuts;
  return shortcuts.map((entry, index) => (index === free ? item : entry));
}

export function openingKit(saved, weapon) {
  if (saved === null) return { inventory: createStartingInventory(weapon), stashes: [], shortcuts: startingShortcuts(weapon) };
  const inventory = Inventory.fromSnapshot(saved.inventory);
  const missing = grantsSince(saved.kit ?? CURRENT_KIT, weapon);
  return {
    inventory,
    stashes: saved.stashes.map((stash) => ({ ...stash })),
    shortcuts: missing.reduce((shortcuts, entry) => grantItem(inventory, shortcuts, entry), [...saved.hotbar]),
  };
}
