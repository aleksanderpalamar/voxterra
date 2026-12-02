import { COINS } from '../trade/coins.js';

export function formatCoins(amount) {
  if (amount === 0) return '0 CP';
  let remaining = amount;
  const parts = [];
  COINS.forEach(({ value, symbol }) => {
    const count = Math.floor(remaining / value);
    remaining -= count * value;
    if (count > 0) parts.push(`${count} ${symbol}`);
  });
  return parts.join(' ');
}
