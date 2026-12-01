import { dragCapacity } from './carrying.js';
import { ITEMS } from './items.js';

export const RECOVERY_RADIUS = 2;

export function createStash(position, { hasBag, stacks }) {
  if (!hasBag && stacks.length === 0) return null;
  const { x, y, z } = position;
  return { position: { x, y, z }, hasBag, stacks: stacks.map((stack) => ({ ...stack })) };
}

export function isNearStash(stash, position) {
  const { x, y, z } = stash.position;
  return Math.hypot(position.x - x, position.y - y, position.z - z) <= RECOVERY_RADIUS;
}

function carryableCount(inventory, item, count, strength) {
  const weightLeft = dragCapacity(strength) - inventory.weight();
  const byWeight = Math.max(0, Math.floor(weightLeft / ITEMS[item].weight));
  return Math.min(count, byWeight, inventory.spaceFor(item));
}

export function recoverStash(inventory, stash, strength) {
  if (stash.hasBag) inventory.equipBag();
  const stacks = stash.stacks
    .map(({ item, count }) => ({ item, count: count - inventory.add(item, carryableCount(inventory, item, count, strength)) }))
    .filter(({ count }) => count > 0);
  return stacks.length === 0 ? null : { position: stash.position, hasBag: false, stacks };
}
