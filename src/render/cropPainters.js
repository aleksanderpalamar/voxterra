import { TILE_SIZE, TRANSPARENT, jitter, shade } from './paintKit.js';

const SOIL = [92, 62, 38];
const STALK = [168, 150, 66];
const GRAIN = [222, 188, 86];
const HEAD_ROWS = 5;
const STALK_CHANCE = 0.45;
const HEAD_CHANCE = 0.3;

export function farmlandTopPainter(random) {
  return (x, y) => {
    const furrow = y % 4 === 0 || y % 4 === 3;
    return jitter(shade(SOIL, furrow ? 0.7 : 1), random, 0.08);
  };
}

export function wheatSidePainter(random) {
  const stalks = Array.from({ length: TILE_SIZE }, () => (random() < STALK_CHANCE ? Math.floor(random() * 4) : null));
  return (x, y) => {
    const top = stalks[x];
    if (top === null || y < top) return [0, 0, 0, TRANSPARENT];
    if (y < top + HEAD_ROWS) return jitter(GRAIN, random, 0.12);
    return jitter(STALK, random, 0.1);
  };
}

export function wheatTopPainter(random) {
  return () => {
    if (random() > HEAD_CHANCE) return [0, 0, 0, TRANSPARENT];
    return jitter(random() < 0.7 ? GRAIN : STALK, random, 0.12);
  };
}
