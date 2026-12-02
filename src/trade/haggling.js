import { Attitude } from '../social/attitude.js';
import { SALE_FRACTION, unitCost } from './prices.js';

export const MINIMUM_PRICE = 1;
export const FAVOR_DISCOUNT = 0.2;

export const ATTITUDE_MARKUP = Object.freeze({
  [Attitude.FRIENDLY]: 0.9,
  [Attitude.INDIFFERENT]: 1,
  [Attitude.HOSTILE]: 1.25,
});

export const Favor = Object.freeze({
  NONE: 'none',
  DISCOUNT: 'discount',
});

function askingPrice(cost, { attitude, favor }) {
  const base = cost * ATTITUDE_MARKUP[attitude];
  const discounted = favor === Favor.DISCOUNT ? base * (1 - FAVOR_DISCOUNT) : base;
  return Math.max(MINIMUM_PRICE, Math.ceil(discounted));
}

export function buyPrice(item, count, terms) {
  return askingPrice(unitCost(item) * count, terms);
}

export function sellPrice(item, count, { attitude }) {
  const offer = (unitCost(item) * count * SALE_FRACTION) / ATTITUDE_MARKUP[attitude];
  return Math.floor(offer);
}

export function servicePrice(cost, terms) {
  return askingPrice(cost, terms);
}
