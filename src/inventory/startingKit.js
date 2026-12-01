import { Inventory } from './inventory.js';
import { Item } from './items.js';

export const STARTING_SHORTCUTS = Object.freeze([Item.CAMPFIRE]);

export function createStartingInventory() {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  return inventory;
}
