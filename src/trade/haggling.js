import { Attitude } from '../social/attitude.js';
import { SALE_FRACTION, unitCost } from './prices.js';
import { KINSHIP_MARKUP, Kinship } from '../society/kinship.js';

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

function markupOf({ attitude, kinship = Kinship.FAMILIAR }) {
  return ATTITUDE_MARKUP[attitude] * KINSHIP_MARKUP[kinship];
}

function askingPrice(cost, terms) {
  const { favor } = terms;
  const base = cost * markupOf(terms);
  const discounted = favor === Favor.DISCOUNT ? base * (1 - FAVOR_DISCOUNT) : base;
  return Math.max(MINIMUM_PRICE, Math.ceil(discounted));
}

export function buyPrice(item, count, terms) {
  return askingPrice(unitCost(item) * count, terms);
}

export function sellPrice(item, count, terms) {
  const offer = (unitCost(item) * count * SALE_FRACTION) / markupOf(terms);
  return Math.floor(offer);
}

export function servicePrice(cost, terms) {
  return askingPrice(cost, terms);
}
