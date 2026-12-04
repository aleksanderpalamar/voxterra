import { Biome } from './biomes.js';
import { SEA_LEVEL } from './terrainShape.js';

export function isDryLand(column) {
  return column.surfaceY > SEA_LEVEL && column.biome !== Biome.OCEAN;
}
