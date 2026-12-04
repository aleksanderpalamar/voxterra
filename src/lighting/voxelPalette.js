import { lightClassOf } from './lightClass.js';
import { GLOSS_SHIFT, glossOf } from './surfaceGloss.js';

export const PALETTE_STRIDE = 4;
const BLOCK_TYPES = 256;

function toByte(value) {
  return Math.round(Math.min(Math.max(value, 0), 1) * 255);
}

export function createVoxelPalette(albedoOf) {
  const palette = new Uint8Array(BLOCK_TYPES * PALETTE_STRIDE);
  for (let type = 0; type < BLOCK_TYPES; type++) {
    const offset = type * PALETTE_STRIDE;
    albedoOf(type).forEach((value, channel) => {
      palette[offset + channel] = toByte(value);
    });
    palette[offset + 3] = lightClassOf(type) | (glossOf(type) << GLOSS_SHIFT);
  }
  return palette;
}
