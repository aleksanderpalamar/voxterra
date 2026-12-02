import { Item } from '../inventory/items.js';

export const COPPER_PER_GOLD = 100;

export const COINS = Object.freeze([
  Object.freeze({ item: Item.GOLD_PIECE, value: 100, symbol: 'GP' }),
  Object.freeze({ item: Item.SILVER_PIECE, value: 10, symbol: 'SP' }),
  Object.freeze({ item: Item.COPPER_PIECE, value: 1, symbol: 'CP' }),
]);

export function isCoin(item) {
  return COINS.some((coin) => coin.item === item);
}

export function gold(amount) {
  return amount * COPPER_PER_GOLD;
}

export function silver(amount) {
  return amount * 10;
}

export function purseValue(inventory) {
  return COINS.reduce((total, coin) => total + inventory.count(coin.item) * coin.value, 0);
}

export function coinsFor(amount) {
  let remaining = amount;
  return COINS.map((coin) => {
    const count = Math.floor(remaining / coin.value);
    remaining -= count * coin.value;
    return { item: coin.item, count };
  }).filter(({ count }) => count > 0);
}
