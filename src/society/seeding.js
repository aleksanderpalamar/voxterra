import { createRandom, hashCoordinates } from '../core/random.js';

export const Salt = Object.freeze({
  SITE: 0x51e5,
  SETTLEMENT: 0x5e77,
  FACTION: 0xfac7,
  RELATION: 0x4e1a,
  NPC: 0x09c0,
  BOND: 0xb0d5,
  LAYOUT: 0x1a70,
  DIPLOMACY: 0xd1b1,
});

export function seededRandom(seed, salt, ...keys) {
  const hash = keys.reduce((current, key) => hashCoordinates(current, key | 0, salt), hashCoordinates(seed, salt, keys.length));
  return createRandom(hash);
}

export function pickOne(random, options) {
  return options[Math.floor(random() * options.length)];
}

export function pickWeighted(random, weights) {
  const entries = Object.entries(weights).filter(([, weight]) => weight > 0);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let target = random() * total;
  for (const [key, weight] of entries) {
    target -= weight;
    if (target < 0) return key;
  }
  return entries[entries.length - 1][0];
}

export function randomBetween(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

export function hashText(text) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193) >>> 0;
  }
  return hash;
}
