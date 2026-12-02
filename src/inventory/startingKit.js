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

const STARTING_GRANTS = (weapon) => [grant(Item.CAMPFIRE), ...KIT_UPGRADES.flatMap((upgrade) => upgrade.grants(weapon))];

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
  if (inventory.count(item) > 0) return { shortcuts, granted: true };
  if (inventory.add(item, count) === 0) return { shortcuts, granted: false };
  const free = shortcuts.indexOf(null);
  if (shortcut === Shortcut.NONE || free === -1) return { shortcuts, granted: true };
  return { shortcuts: shortcuts.map((entry, index) => (index === free ? item : entry)), granted: true };
}

function applyUpgrades(inventory, shortcuts, edition, weapon) {
  let state = { shortcuts, kit: edition };
  for (const upgrade of KIT_UPGRADES.filter((candidate) => candidate.edition > edition)) {
    const applied = applyGrants(inventory, state.shortcuts, upgrade.grants(weapon));
    if (applied === null) return state;
    state = { shortcuts: applied, kit: upgrade.edition };
  }
  return state;
}

function applyGrants(inventory, shortcuts, grants) {
  let current = shortcuts;
  for (const entry of grants) {
    const result = grantItem(inventory, current, entry);
    if (!result.granted) return null;
    current = result.shortcuts;
  }
  return current;
}

export function openingKit(saved, weapon) {
  if (saved === null) {
    return { inventory: createStartingInventory(weapon), stashes: [], shortcuts: startingShortcuts(weapon), kit: CURRENT_KIT };
  }
  const inventory = Inventory.fromSnapshot(saved.inventory);
  const { shortcuts, kit } = applyUpgrades(inventory, [...saved.hotbar], saved.kit ?? CURRENT_KIT, weapon);
  return { inventory, stashes: saved.stashes.map((stash) => ({ ...stash })), shortcuts, kit };
}
