import { Inventory } from '../inventory/inventory.js';
import { COINS, coinsFor, purseValue } from './coins.js';

export const PaymentOutcome = Object.freeze({
  DONE: 'done',
  SHORT: 'short',
  NO_ROOM: 'no-room',
});

function rebalanced(inventory, total) {
  const trial = Inventory.fromSnapshot(inventory.snapshot());
  COINS.forEach((coin) => trial.remove(coin.item, trial.count(coin.item)));
  const fits = coinsFor(total).every(({ item, count }) => trial.add(item, count) === count);
  return fits ? trial : null;
}

function settle(inventory, total) {
  const trial = rebalanced(inventory, total);
  if (trial === null) return PaymentOutcome.NO_ROOM;
  inventory.slots = trial.slots;
  return PaymentOutcome.DONE;
}

export function pay(inventory, amount) {
  const value = purseValue(inventory);
  if (value < amount) return PaymentOutcome.SHORT;
  return settle(inventory, value - amount);
}

export function receive(inventory, amount) {
  return settle(inventory, purseValue(inventory) + amount);
}
