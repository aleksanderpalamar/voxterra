import { Medium } from '../world/blockTypes.js';
import { mixColor } from '../time/skyPalette.js';

const DARKNESS = 0x000000;

const UNDERWATER = Object.freeze({
  fogColor: 0x1b4f7c,
  near: 0.5,
  far: 22,
  tint: Object.freeze({ color: 0x1f5f9e, opacity: 0.28 }),
});

export function atmosphereFor(medium, air) {
  if (medium === Medium.WATER) {
    const brightness = air.brightness ?? 1;
    const fogColor = mixColor(DARKNESS, UNDERWATER.fogColor, brightness);
    const tint = { ...UNDERWATER.tint, color: mixColor(DARKNESS, UNDERWATER.tint.color, brightness) };
    return { ...UNDERWATER, fogColor, tint, background: fogColor, skyVisible: false };
  }
  return { fogColor: air.color, background: air.color, near: air.near, far: air.far, skyVisible: true, tint: null };
}
