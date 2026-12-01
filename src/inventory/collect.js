import { dragCapacity } from './carrying.js';
import { ITEMS, itemForBlock } from './items.js';

export const CollectResult = Object.freeze({
  COLLECTED: 'collected',
  NOTHING: 'nothing',
  NO_SPACE: 'no-space',
  TOO_HEAVY: 'too-heavy',
});

export function carryableCount(inventory, item, count, strength) {
  const weightLeft = dragCapacity(strength) - inventory.weight();
  const byWeight = Math.max(0, Math.floor(weightLeft / ITEMS[item].weight));
  return Math.min(count, byWeight, inventory.spaceFor(item));
}

export function collectFromBlock(inventory, blockType, strength) {
  const item = itemForBlock(blockType);
  if (item === null) return CollectResult.NOTHING;
  if (inventory.spaceFor(item) === 0) return CollectResult.NO_SPACE;
  if (inventory.weight() + ITEMS[item].weight > dragCapacity(strength)) return CollectResult.TOO_HEAVY;
  inventory.add(item, 1);
  return CollectResult.COLLECTED;
}
