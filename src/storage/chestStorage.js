import { carryableCount } from '../inventory/collect.js';
import { Inventory } from '../inventory/inventory.js';
import { ITEMS } from '../inventory/items.js';

export const CHEST_SLOTS = 10;

export const ChestAccess = Object.freeze({
  OPEN: 'open',
  OWNED_BY_RESIDENTS: 'owned-by-residents',
});

export function chestAccess(insideSettlement) {
  return insideSettlement ? ChestAccess.OWNED_BY_RESIDENTS : ChestAccess.OPEN;
}

function keyOf({ x, y, z }) {
  return `${x},${y},${z}`;
}

function isStack(value) {
  return typeof value === 'object' && value !== null && ITEMS[value.item] !== undefined
    && Number.isInteger(value.count) && value.count > 0 && value.count <= ITEMS[value.item].maxStack;
}

function emptyChest() {
  return new Inventory({ slots: CHEST_SLOTS });
}

function chestFrom(slots) {
  const chest = emptyChest();
  if (!Array.isArray(slots)) return chest;
  slots.slice(0, CHEST_SLOTS).forEach((slot, index) => {
    chest.slots[index] = isStack(slot) ? { item: slot.item, count: slot.count } : null;
  });
  return chest;
}

function hasItems(chest) {
  return chest.slots.some((slot) => slot !== null);
}

export class ChestStorage {
  constructor(chests = new Map()) {
    this.chests = chests;
  }

  contentsAt(position) {
    const key = keyOf(position);
    if (!this.chests.has(key)) this.chests.set(key, emptyChest());
    return this.chests.get(key);
  }

  store(player, slotIndex, position) {
    const slot = player.slots[slotIndex] ?? null;
    if (slot === null) return 0;
    const moved = this.contentsAt(position).add(slot.item, slot.count);
    player.takeFromSlot(slotIndex, moved);
    return moved;
  }

  retrieve(player, slotIndex, position, strength) {
    const chest = this.contentsAt(position);
    const slot = chest.slots[slotIndex] ?? null;
    if (slot === null) return 0;
    const moved = player.add(slot.item, carryableCount(player, slot.item, slot.count, strength));
    chest.takeFromSlot(slotIndex, moved);
    return moved;
  }

  empty(position) {
    const key = keyOf(position);
    const chest = this.chests.get(key) ?? null;
    this.chests.delete(key);
    if (chest === null) return [];
    return chest.slots.filter((slot) => slot !== null).map((slot) => ({ ...slot }));
  }

  toJSON() {
    const entries = [...this.chests.entries()].filter(([, chest]) => hasItems(chest));
    return Object.fromEntries(entries.map(([key, chest]) => [key, chest.snapshot().slots]));
  }

  static fromJSON(data) {
    if (typeof data !== 'object' || data === null) return new ChestStorage();
    return new ChestStorage(new Map(Object.entries(data).map(([key, slots]) => [key, chestFrom(slots)])));
  }
}
