import { Biome } from '../src/world/biomes.js';
import { SEA_LEVEL } from '../src/world/terrainShape.js';

export function uniformLand(biome, surfaceY = SEA_LEVEL + 8) {
  return { columnAt: () => ({ biome, surfaceY }) };
}

export function stripedLand() {
  const stripes = [Biome.FOREST, Biome.PLAINS, Biome.MOUNTAINS, Biome.DESERT, Biome.OCEAN, Biome.TAIGA];
  return {
    columnAt: (x, z) => {
      const biome = stripes[Math.abs(Math.floor((x + z * 3) / 97)) % stripes.length];
      return { biome, surfaceY: biome === Biome.OCEAN ? SEA_LEVEL - 6 : SEA_LEVEL + 10 };
    },
  };
}

export function countBy(items, key) {
  const counts = {};
  items.forEach((item) => { counts[item[key]] = (counts[item[key]] ?? 0) + 1; });
  return counts;
}
