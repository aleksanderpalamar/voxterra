import { TILE_SIZE, jitter, shade } from './paintKit.js';
import { Wood } from './woodPainters.js';

const Palette = Object.freeze({
  STRAW: [206, 172, 96],
  STRAW_DARK: [158, 124, 62],
  ROPE: [120, 86, 48],
  TARGET_RED: [178, 44, 38],
  TARGET_WHITE: [236, 228, 210],
});

const CENTER = (TILE_SIZE - 1) / 2;
const ROPE_ROWS = Object.freeze([2, TILE_SIZE - 3]);
const RING_WIDTH = 1.6;

function straw(random) {
  return jitter(random() < 0.3 ? Palette.STRAW_DARK : Palette.STRAW, random, 0.08);
}

function targetColor(distance, random) {
  const ring = Math.floor(distance / RING_WIDTH);
  return jitter(ring % 2 === 0 ? Palette.TARGET_RED : Palette.TARGET_WHITE, random, 0.04);
}

export function dummySidePainter(random) {
  return (x, y) => {
    if (ROPE_ROWS.includes(y)) return jitter(Palette.ROPE, random, 0.08);
    const distance = Math.hypot(x - CENTER, y - CENTER);
    if (distance < RING_WIDTH * 3) return targetColor(distance, random);
    return straw(random);
  };
}

export function dummyTopPainter(random) {
  return (x, y) => {
    const post = Math.abs(x - CENTER) < 2 && Math.abs(y - CENTER) < 2;
    return post ? jitter(shade(Wood.OAK.bark, 0.9), random, 0.06) : straw(random);
  };
}

export function dummyBottomPainter(random) {
  return () => jitter(Wood.OAK.bark, random, 0.08);
}
