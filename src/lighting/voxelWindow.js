export const WINDOW_CHUNKS = 16;
const HALF_WINDOW = WINDOW_CHUNKS / 2;

export function windowAround(chunkX, chunkZ) {
  return Object.freeze({ minChunkX: chunkX - HALF_WINDOW, minChunkZ: chunkZ - HALF_WINDOW });
}

export function windowContains(window, chunkX, chunkZ) {
  const dx = chunkX - window.minChunkX;
  const dz = chunkZ - window.minChunkZ;
  return dx >= 0 && dx < WINDOW_CHUNKS && dz >= 0 && dz < WINDOW_CHUNKS;
}

export function slotOf(chunkCoordinate) {
  return ((chunkCoordinate % WINDOW_CHUNKS) + WINDOW_CHUNKS) % WINDOW_CHUNKS;
}

export function windowChunks(window) {
  const chunks = [];
  for (let dz = 0; dz < WINDOW_CHUNKS; dz++) {
    for (let dx = 0; dx < WINDOW_CHUNKS; dx++) chunks.push({ chunkX: window.minChunkX + dx, chunkZ: window.minChunkZ + dz });
  }
  return chunks;
}
