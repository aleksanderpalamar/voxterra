import { TILE_SIZE, jitter, shade } from './paintKit.js';
import { Wood } from './woodPainters.js';

const Palette = Object.freeze({
  ASH: [92, 88, 84],
  ASH_DARK: [58, 54, 52],
  EMBER: [214, 82, 28],
  EMBER_BRIGHT: [255, 148, 46],
  FLAME_CORE: [255, 236, 140],
  FLAME: [255, 170, 48],
  FLAME_EDGE: [226, 92, 24],
  SMOKE: [46, 40, 38],
});

const CENTER = (TILE_SIZE - 1) / 2;
const LOG_HEIGHT = 6;

function flameColor(heat, random) {
  if (heat > 0.75) return jitter(Palette.FLAME_CORE, random, 0.05);
  if (heat > 0.45) return jitter(Palette.FLAME, random, 0.08);
  if (heat > 0.2) return jitter(Palette.FLAME_EDGE, random, 0.1);
  return jitter(Palette.SMOKE, random, 0.12);
}

function emberOrAsh(random) {
  const roll = random();
  if (roll < 0.12) return jitter(Palette.EMBER_BRIGHT, random, 0.08);
  if (roll < 0.3) return jitter(Palette.EMBER, random, 0.1);
  return jitter(roll < 0.65 ? Palette.ASH : Palette.ASH_DARK, random, 0.08);
}

export function campfireTopPainter(random) {
  return (x, y) => {
    const onLog = Math.abs(x - y) <= 1 || Math.abs(x + y - (TILE_SIZE - 1)) <= 1;
    const distance = Math.hypot(x - CENTER, y - CENTER) / CENTER;
    if (distance < 0.45) return flameColor(1 - distance * 1.6 + random() * 0.2, random);
    if (onLog) return jitter(shade(Wood.OAK.bark, 0.85), random, 0.08);
    return emberOrAsh(random);
  };
}

export function campfireSidePainter(random) {
  const columns = Array.from({ length: TILE_SIZE }, () => 0.75 + random() * 0.3);
  return (x, y) => {
    const fromBottom = TILE_SIZE - 1 - y;
    if (fromBottom < 1) return emberOrAsh(random);
    if (fromBottom <= LOG_HEIGHT) {
      const seam = fromBottom === Math.floor(LOG_HEIGHT / 2);
      return jitter(shade(seam ? Wood.OAK.barkDark : Wood.OAK.bark, columns[x]), random, 0.05);
    }
    const width = 1 - Math.abs(x - CENTER) / CENTER;
    const height = (fromBottom - LOG_HEIGHT) / (TILE_SIZE - LOG_HEIGHT);
    return flameColor(width * 1.2 - height * 0.9 + random() * 0.25, random);
  };
}

export function campfireBottomPainter(random) {
  return () => emberOrAsh(random);
}
