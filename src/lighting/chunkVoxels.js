import { CHUNK_SIZE } from '../world/chunkLayout.js';
import { PALETTE_STRIDE } from './voxelPalette.js';

export const VOXEL_STRIDE = 4;

export function encodeChunkVoxels(blocks, height, palette, out) {
  if (blocks === null) {
    out.fill(0);
    return out;
  }
  let target = 0;
  for (let z = 0; z < CHUNK_SIZE; z++) {
    for (let y = 0; y < height; y++) {
      const row = CHUNK_SIZE * (z + CHUNK_SIZE * y);
      for (let x = 0; x < CHUNK_SIZE; x++) {
        const source = blocks[row + x] * PALETTE_STRIDE;
        out[target] = palette[source];
        out[target + 1] = palette[source + 1];
        out[target + 2] = palette[source + 2];
        out[target + 3] = palette[source + 3];
        target += VOXEL_STRIDE;
      }
    }
  }
  return out;
}
