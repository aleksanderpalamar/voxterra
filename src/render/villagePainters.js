import { TILE_SIZE, jitter, shade } from './paintKit.js';

const WOOD = [150, 104, 60];
const WOOD_DARK = [86, 58, 32];
const IRON = [84, 84, 90];
const STEEL = [196, 200, 208];
const FLAME = [255, 196, 72];
const FLAME_CORE = [255, 244, 170];
const INK = [40, 28, 18];
const STONE = [128, 128, 132];
const CLOTH = [118, 44, 120];
const GOLD = [222, 182, 66];
const HAY = [212, 182, 82];
const LAST = TILE_SIZE - 1;

function grain(random) {
  const rows = Array.from({ length: TILE_SIZE }, () => 0.86 + random() * 0.2);
  return (x, y) => jitter(shade(WOOD, rows[y]), random, 0.04);
}

export function torchSidePainter(random) {
  return (x, y) => {
    if (y < 6) return jitter(WOOD_DARK, random, 0.05);
    if (y < 8) return jitter(FLAME_CORE, random, 0.04);
    if (y < 10) return jitter(FLAME, random, 0.06);
    return jitter(WOOD, random, 0.05);
  };
}

export function torchTopPainter(random) {
  return () => jitter(FLAME_CORE, random, 0.04);
}

export function signPainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (x === 0 || y === 0 || x === LAST || y === LAST) return jitter(WOOD_DARK, random, 0.05);
    const line = (y === 5 || y === 8 || y === 11) && x > 2 && x < 13 && (x * 7 + y) % 5 !== 0;
    return line ? jitter(INK, random, 0.05) : wood(x, y);
  };
}

export function weaponRackPainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y === 3 || y === 12) return jitter(WOOD_DARK, random, 0.05);
    if ((x === 3 || x === 8 || x === 12) && y > 1 && y < 14) return jitter(y < 5 ? WOOD_DARK : STEEL, random, 0.05);
    return wood(x, y);
  };
}

export function barrelSidePainter(random) {
  const wood = grain(random);
  return (x, y) => {
    if (y === 2 || y === 13) return jitter(IRON, random, 0.05);
    return x % 4 === 0 ? jitter(WOOD_DARK, random, 0.05) : wood(x, y);
  };
}

export function barrelTopPainter(random) {
  const wood = grain(random);
  return (x, y) => {
    const ring = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    return ring > 6 ? jitter(IRON, random, 0.05) : wood(x, y);
  };
}

export function altarTopPainter(random) {
  return (x, y) => {
    if (x >= 6 && x <= 9 && y >= 6 && y <= 9) return jitter(GOLD, random, 0.04);
    if (x >= 2 && x <= 13) return jitter(CLOTH, random, 0.05);
    return jitter(STONE, random, 0.08);
  };
}

export function altarSidePainter(random) {
  return (x, y) => {
    if (y < 5 && x >= 3 && x <= 12) return jitter(CLOTH, random, 0.05);
    return jitter(shade(STONE, (x + y) % 5 === 0 ? 0.85 : 1), random, 0.06);
  };
}

export function troughTopPainter(random) {
  return (x, y) => (x < 2 || y < 2 || x > 13 || y > 13 ? jitter(WOOD_DARK, random, 0.05) : jitter(HAY, random, 0.1));
}

export function troughSidePainter(random) {
  const wood = grain(random);
  return (x, y) => (y % 4 === 3 ? jitter(WOOD_DARK, random, 0.05) : wood(x, y));
}

export function lanternPainter(random) {
  return (x, y) => {
    if (x < 2 || y < 2 || x > 13 || y > 13) return jitter(WOOD_DARK, random, 0.05);
    if (x === 7 || x === 8 || y === 7 || y === 8) return jitter(IRON, random, 0.05);
    const glow = Math.hypot(x - 7.5, y - 7.5) < 3.5 ? FLAME_CORE : FLAME;
    return jitter(glow, random, 0.05);
  };
}
