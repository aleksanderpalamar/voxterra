import { Biome } from '../world/biomes.js';
import { SEA_LEVEL } from '../world/terrainShape.js';
import { SITE_CELL_SIZE, SITE_MARGIN } from './regions.js';
import { Salt, seededRandom } from './seeding.js';

export const HABITABILITY = Object.freeze({
  [Biome.OCEAN]: 0,
  [Biome.BEACH]: 0.5,
  [Biome.PLAINS]: 0.65,
  [Biome.FOREST]: 0.55,
  [Biome.TAIGA]: 0.4,
  [Biome.TUNDRA]: 0.25,
  [Biome.DESERT]: 0.3,
  [Biome.SAVANNA]: 0.5,
  [Biome.RAINFOREST]: 0.4,
  [Biome.MOUNTAINS]: 0.45,
});

const SURROUNDINGS = Object.freeze([[0, 0], [32, 0], [-32, 0], [0, 32], [0, -32]]);

function jittered(random, origin) {
  return origin + SITE_MARGIN + Math.floor(random() * (SITE_CELL_SIZE - 2 * SITE_MARGIN));
}

function isDryLand(column) {
  return column.biome !== Biome.OCEAN && column.surfaceY > SEA_LEVEL;
}

export function surveySite(seed, inspector, region, cell) {
  const random = seededRandom(seed, Salt.SITE, region.regionX, region.regionZ, cell.index);
  const x = jittered(random, cell.originX);
  const z = jittered(random, cell.originZ);
  const column = inspector.columnAt(x, z);
  if (!isDryLand(column)) return null;
  if (random() >= HABITABILITY[column.biome]) return null;
  const surroundings = SURROUNDINGS.map(([dx, dz]) => inspector.columnAt(x + dx, z + dz).biome);
  return Object.freeze({ x, z, surfaceY: column.surfaceY, biome: column.biome, surroundings: Object.freeze(surroundings) });
}
