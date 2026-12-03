import { ITEMS } from '../inventory/items.js';

const EMPTY_NAME = 'Vazio';

function describeSlot(slot, index) {
  if (slot === null) return { index, item: null, name: EMPTY_NAME, count: 0 };
  return { index, item: slot.item, name: ITEMS[slot.item].name, count: slot.count };
}

export function describeChest({ chest, player }) {
  return {
    chestSlots: chest.slots.map(describeSlot),
    playerSlots: player.slots.map(describeSlot),
  };
}
