import { Inventory } from './inventory.js';
import { ARROW_STACK, Item } from './items.js';

export const KitEdition = Object.freeze({
  CAMPFIRE_ONLY: 1,
  CLASS_WEAPON: 2,
  TRAINING_DUMMY: 3,
  ARROWS: 4,
  DWARVEN_AXE: 5,
  BACKGROUND_GOLD: 6,
});

export const CURRENT_KIT = KitEdition.BACKGROUND_GOLD;

export const Shortcut = Object.freeze({
  ASSIGN: 'assign',
  NONE: 'none',
});

function grant(item, count = 1, shortcut = Shortcut.ASSIGN) {
  return Object.freeze({ item, count, shortcut });
}

function upgrade(edition, grants, migrate = (inventory, shortcuts, weapon, gold) => applyGrants(inventory, shortcuts, grants(weapon, gold))) {
  return Object.freeze({ edition, grants, migrate });
}

function swapForBattleaxe(inventory, shortcuts, weapon) {
  if (weapon !== Item.BATTLEAXE) return shortcuts;
  if (inventory.replace(Item.LONGSWORD, Item.BATTLEAXE) === 0) return applyGrants(inventory, shortcuts, [grant(Item.BATTLEAXE)]);
  return shortcuts.map((entry) => (entry === Item.LONGSWORD ? Item.BATTLEAXE : entry));
}

const KIT_UPGRADES = Object.freeze([
  upgrade(KitEdition.CLASS_WEAPON, (weapon) => (weapon === null ? [] : [grant(weapon)])),
  upgrade(KitEdition.TRAINING_DUMMY, () => [grant(Item.TRAINING_DUMMY)]),
  upgrade(KitEdition.ARROWS, (weapon) => (weapon === Item.LONGBOW ? [grant(Item.ARROWS, ARROW_STACK, Shortcut.NONE)] : [])),
  upgrade(KitEdition.DWARVEN_AXE, () => [], swapForBattleaxe),
  upgrade(KitEdition.BACKGROUND_GOLD, (_weapon, gold) => (gold > 0 ? [grant(Item.GOLD_PIECE, gold, Shortcut.NONE)] : [])),
]);

const STARTING_GRANTS = (weapon, gold) => [grant(Item.CAMPFIRE), ...KIT_UPGRADES.flatMap((upgrade) => upgrade.grants(weapon, gold))];

export function isKitEdition(value) {
  return Object.values(KitEdition).includes(value);
}

export function startingShortcuts(weapon, gold = 0) {
  return STARTING_GRANTS(weapon, gold).filter(({ shortcut }) => shortcut === Shortcut.ASSIGN).map(({ item }) => item);
}

export function createStartingInventory(weapon, gold = 0) {
  const inventory = new Inventory({ hasBag: true });
  STARTING_GRANTS(weapon, gold).forEach(({ item, count }) => inventory.add(item, count));
  return inventory;
}

export function grantItem(inventory, shortcuts, { item, count, shortcut }) {
  if (inventory.count(item) > 0) return { shortcuts, granted: true };
  if (inventory.add(item, count) === 0) return { shortcuts, granted: false };
  const free = shortcuts.indexOf(null);
  if (shortcut === Shortcut.NONE || free === -1) return { shortcuts, granted: true };
  return { shortcuts: shortcuts.map((entry, index) => (index === free ? item : entry)), granted: true };
}

function applyUpgrades(inventory, shortcuts, edition, weapon, gold) {
  let state = { shortcuts, kit: edition };
  for (const pending of KIT_UPGRADES.filter((candidate) => candidate.edition > edition)) {
    const applied = pending.migrate(inventory, state.shortcuts, weapon, gold);
    if (applied === null) return state;
    state = { shortcuts: applied, kit: pending.edition };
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

export function openingKit(saved, weapon, gold = 0) {
  if (saved === null) {
    return { inventory: createStartingInventory(weapon, gold), stashes: [], shortcuts: startingShortcuts(weapon, gold), kit: CURRENT_KIT };
  }
  const inventory = Inventory.fromSnapshot(saved.inventory);
  const { shortcuts, kit } = applyUpgrades(inventory, [...saved.hotbar], saved.kit ?? CURRENT_KIT, weapon, gold);
  return { inventory, stashes: saved.stashes.map((stash) => ({ ...stash })), shortcuts, kit };
}
