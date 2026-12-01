import { HOTBAR_SIZE } from '../hotbar/hotbar.js';
import { BAG_SLOTS, BASE_SLOTS } from '../inventory/inventory.js';
import { ITEMS } from '../inventory/items.js';

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

function isStack(slot) {
  if (slot === null) return true;
  if (!isRecord(slot) || !ITEMS[slot.item]) return false;
  return Number.isInteger(slot.count) && slot.count >= 1 && slot.count <= ITEMS[slot.item].maxStack;
}

function isInventory(raw) {
  if (!isRecord(raw) || typeof raw.hasBag !== 'boolean' || !Array.isArray(raw.slots)) return false;
  const capacity = BASE_SLOTS + (raw.hasBag ? BAG_SLOTS : 0);
  return raw.slots.length === capacity && raw.slots.every(isStack);
}

function isHotbar(raw) {
  return Array.isArray(raw) && raw.length === HOTBAR_SIZE && raw.every((entry) => entry === null || ITEMS[entry] !== undefined);
}

export function parseInventoryState(raw) {
  if (!isRecord(raw) || !isInventory(raw.inventory) || !isHotbar(raw.hotbar)) return null;
  return {
    inventory: { hasBag: raw.inventory.hasBag, slots: raw.inventory.slots.map((slot) => (slot === null ? null : { item: slot.item, count: slot.count })) },
    hotbar: [...raw.hotbar],
  };
}
