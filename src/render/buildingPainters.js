import { TILE_SIZE, jitter, shade } from './paintKit.js';

const PLANK = [172, 132, 82];
const PLANK_SEAM = [108, 78, 44];
const COBBLE = [128, 128, 124];
const COBBLE_MORTAR = [84, 84, 80];
const THATCH = [196, 164, 84];
const THATCH_DARK = [142, 112, 52];
const MUD_BRICK = [192, 140, 96];
const MUD_MORTAR = [156, 112, 76];
const HIDE = [176, 148, 112];
const HIDE_STITCH = [110, 86, 60];

const PLANK_ROWS = 4;
const BRICK_HEIGHT = 4;
const BRICK_WIDTH = 8;
const STONE_CELLS = 4;

export function planksPainter(random) {
  const rowShade = Array.from({ length: PLANK_ROWS }, () => 0.88 + random() * 0.2);
  const rowHeight = TILE_SIZE / PLANK_ROWS;
  const joints = Array.from({ length: PLANK_ROWS }, () => Math.floor(random() * TILE_SIZE));
  return (x, y) => {
    const row = Math.floor(y / rowHeight);
    if (y % rowHeight === rowHeight - 1 || x === joints[row]) return jitter(PLANK_SEAM, random, 0.05);
    return jitter(shade(PLANK, rowShade[row]), random, 0.04);
  };
}

export function cobblestonePainter(random) {
  const cellSize = TILE_SIZE / STONE_CELLS;
  const offsets = Array.from({ length: STONE_CELLS }, () => Math.floor(random() * cellSize));
  const shades = Array.from({ length: STONE_CELLS * STONE_CELLS }, () => 0.82 + random() * 0.3);
  return (x, y) => {
    const row = Math.floor(y / cellSize);
    const shiftedX = (x + offsets[row]) % TILE_SIZE;
    const column = Math.floor(shiftedX / cellSize);
    if (y % cellSize === 0 || shiftedX % cellSize === 0) return jitter(COBBLE_MORTAR, random, 0.06);
    return jitter(shade(COBBLE, shades[row * STONE_CELLS + column]), random, 0.06);
  };
}

export function thatchPainter(random) {
  const strands = Array.from({ length: TILE_SIZE }, () => 0.8 + random() * 0.3);
  return (x, y) => {
    const base = (y + x * 3) % 7 === 0 ? THATCH_DARK : THATCH;
    return jitter(shade(base, strands[x]), random, 0.08);
  };
}

export function mudBrickPainter(random) {
  return (x, y) => {
    const course = Math.floor(y / BRICK_HEIGHT);
    const shifted = x + (course % 2) * (BRICK_WIDTH / 2);
    if (y % BRICK_HEIGHT === 0 || shifted % BRICK_WIDTH === 0) return jitter(MUD_MORTAR, random, 0.04);
    return jitter(MUD_BRICK, random, 0.06);
  };
}

export function hidePainter(random) {
  const patches = Array.from({ length: 4 }, () => 0.9 + random() * 0.15);
  return (x, y) => {
    if ((x === 0 || x === TILE_SIZE - 1) && y % 3 === 0) return jitter(HIDE_STITCH, random, 0.05);
    const patch = patches[(x >> 3) + 2 * (y >> 3)];
    return jitter(shade(HIDE, patch), random, 0.05);
  };
}
