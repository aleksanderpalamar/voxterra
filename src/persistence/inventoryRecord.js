import { HOTBAR_SIZE } from '../hotbar/hotbar.js';
import { BAG_SLOTS, BASE_SLOTS } from '../inventory/inventory.js';
import { ITEMS } from '../inventory/items.js';
import { isKitEdition } from '../inventory/startingKit.js';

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

function isPosition(raw) {
  return isRecord(raw) && ['x', 'y', 'z'].every((axis) => Number.isFinite(raw[axis]));
}

function isStash(raw) {
  return isRecord(raw) && isPosition(raw.position) && typeof raw.hasBag === 'boolean'
    && Array.isArray(raw.stacks) && raw.stacks.every((stack) => stack !== null && isStack(stack));
}

function copyStack({ item, count }) {
  return { item, count };
}

function copyStash({ position, hasBag, stacks }) {
  return { position: { x: position.x, y: position.y, z: position.z }, hasBag, stacks: stacks.map(copyStack) };
}

export function parseInventoryState(raw) {
  if (!isRecord(raw) || !isInventory(raw.inventory) || !isHotbar(raw.hotbar)) return null;
  const stashes = raw.stashes ?? [];
  if (!Array.isArray(stashes) || !stashes.every(isStash)) return null;
  const kit = isKitEdition(raw.kit) ? { kit: raw.kit } : {};
  return {
    ...kit,
    inventory: { hasBag: raw.inventory.hasBag, slots: raw.inventory.slots.map((slot) => (slot === null ? null : copyStack(slot))) },
    hotbar: [...raw.hotbar],
    stashes: stashes.map(copyStash),
  };
}
