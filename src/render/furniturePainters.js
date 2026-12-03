import { TILE_SIZE, jitter, shade } from './paintKit.js';

const WOOD = [150, 104, 60];
const WOOD_DARK = [96, 64, 36];
const WOOL = [176, 48, 44];
const PILLOW = [230, 226, 214];
const IRON = [78, 78, 84];
const LATCH = [214, 178, 72];
const CLOTH = [120, 90, 160];
const TOOL = [140, 140, 148];

const EDGE = 1;
const LAST = TILE_SIZE - 1;

function isEdge(x, y) {
  return x < EDGE || y < EDGE || x > LAST - EDGE || y > LAST - EDGE;
}

function grain(random) {
  const rows = Array.from({ length: TILE_SIZE }, () => 0.86 + random() * 0.2);
  return (x, y) => jitter(shade(WOOD, rows[y]), random, 0.04);
}

export function bedTopPainter(random) {
  return (x, y) => {
    if (isEdge(x, y)) return jitter(WOOD_DARK, random, 0.05);
    if (y < 5) return jitter(PILLOW, random, 0.03);
    return jitter(shade(WOOL, (x + y) % 6 === 0 ? 0.85 : 1), random, 0.05);
  };
}

export function bedSidePainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y < 4) return jitter(WOOL, random, 0.05);
    if (y > 11 && (x < 2 || x > 13)) return jitter(WOOD_DARK, random, 0.05);
    if (y > 11) return jitter(shade(WOOD_DARK, 0.45), random, 0.05);
    return wood(x, y);
  };
}

export function chestTopPainter(random) {
  const wood = grain(random);
  return (x, y) => (isEdge(x, y) || x === 7 || x === 8 ? jitter(IRON, random, 0.05) : wood(x, y));
}

export function chestSidePainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y === 5 || y === 6) return (x >= 6 && x <= 9) ? jitter(LATCH, random, 0.04) : jitter(IRON, random, 0.05);
    if (isEdge(x, y)) return jitter(IRON, random, 0.05);
    return wood(x, y);
  };
}

export function tableTopPainter(random) {
  const wood = grain(random);
  return (x, y) => (isEdge(x, y) ? jitter(WOOD_DARK, random, 0.05) : wood(x, y));
}

export function tableSidePainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y < 3) return wood(x, y);
    if (x < 3 || x > 12) return jitter(WOOD_DARK, random, 0.05);
    return jitter(shade(WOOD_DARK, 0.45), random, 0.05);
  };
}

export function benchTopPainter(random) {
  const wood = grain(random);
  return (x, y) => (y % 5 === 4 ? jitter(WOOD_DARK, random, 0.05) : wood(x, y));
}

export function benchSidePainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y < 4) return wood(x, y);
    if (y > 7 && (x < 3 || x > 12)) return jitter(WOOD_DARK, random, 0.05);
    return jitter(shade(WOOD_DARK, 0.45), random, 0.05);
  };
}

export function workbenchTopPainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (isEdge(x, y)) return jitter(WOOD_DARK, random, 0.05);
    if (y >= 4 && y <= 5 && x >= 3 && x <= 11) return jitter(TOOL, random, 0.05);
    if (x >= 10 && x <= 12 && y >= 8 && y <= 12) return jitter(CLOTH, random, 0.05);
    return wood(x, y);
  };
}

export function workbenchSidePainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y < 3) return wood(x, y);
    if (x < 3 || x > 12) return jitter(WOOD_DARK, random, 0.05);
    if (y > 8 && y < 11) return jitter(WOOD_DARK, random, 0.05);
    if (y >= 6 && y <= 7 && x >= 5 && x <= 10) return jitter(TOOL, random, 0.05);
    return jitter(shade(WOOD, 0.55), random, 0.05);
  };
}
