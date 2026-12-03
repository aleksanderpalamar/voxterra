import { Item } from '../inventory/items.js';

export const Species = Object.freeze({
  SHEEP: 'sheep',
  COW: 'cow',
  CHICKEN: 'chicken',
});

function animal(values) {
  return Object.freeze({ ...values, body: Object.freeze(values.body) });
}

export const ANIMALS = Object.freeze({
  [Species.SHEEP]: animal({ name: 'Sheep', item: Item.SHEEP, product: Item.WOOL, restHours: 24, speed: 1.1, body: { width: 0.8, height: 1.1 } }),
  [Species.COW]: animal({ name: 'Cow', item: Item.COW, product: Item.MILK, restHours: 12, speed: 0.9, body: { width: 0.9, height: 1.4 } }),
  [Species.CHICKEN]: animal({ name: 'Chicken', item: Item.CHICKEN, product: Item.EGG, restHours: 8, speed: 1.3, body: { width: 0.4, height: 0.7 } }),
});

export function speciesOfItem(item) {
  const found = Object.entries(ANIMALS).find(([, entry]) => entry.item === item);
  return found === undefined ? null : found[0];
}
