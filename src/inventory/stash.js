import { carryableCount } from './collect.js';

export function createStash(position, { hasBag, stacks }) {
  if (!hasBag && stacks.length === 0) return null;
  const { x, y, z } = position;
  return { position: { x, y, z }, hasBag, stacks: stacks.map((stack) => ({ ...stack })) };
}

export function recoverStash(inventory, stash, strength) {
  if (stash.hasBag) inventory.equipBag();
  const stacks = stash.stacks
    .map(({ item, count }) => ({ item, count: count - inventory.add(item, carryableCount(inventory, item, count, strength)) }))
    .filter(({ count }) => count > 0);
  return stacks.length === 0 ? null : { position: stash.position, hasBag: false, stacks };
}
