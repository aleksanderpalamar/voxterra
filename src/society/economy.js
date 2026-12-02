import { Biome } from '../world/biomes.js';

export const Resource = Object.freeze({
  TIMBER: 'timber',
  STONE: 'stone',
  ORE: 'ore',
  GRAIN: 'grain',
  LIVESTOCK: 'livestock',
  FISH: 'fish',
  GAME: 'game',
  FURS: 'furs',
  HERBS: 'herbs',
  SALT: 'salt',
});

export const Activity = Object.freeze({
  FARMING: 'farming',
  HERDING: 'herding',
  LOGGING: 'logging',
  MINING: 'mining',
  FISHING: 'fishing',
  HUNTING: 'hunting',
  GATHERING: 'gathering',
  CRAFTING: 'crafting',
  TRADE: 'trade',
});

export const BIOME_RESOURCES = Object.freeze({
  [Biome.OCEAN]: Object.freeze([Resource.FISH]),
  [Biome.BEACH]: Object.freeze([Resource.FISH, Resource.SALT]),
  [Biome.PLAINS]: Object.freeze([Resource.GRAIN, Resource.LIVESTOCK]),
  [Biome.FOREST]: Object.freeze([Resource.TIMBER, Resource.GAME, Resource.HERBS]),
  [Biome.TAIGA]: Object.freeze([Resource.TIMBER, Resource.FURS]),
  [Biome.TUNDRA]: Object.freeze([Resource.FURS, Resource.FISH]),
  [Biome.DESERT]: Object.freeze([Resource.SALT, Resource.STONE]),
  [Biome.SAVANNA]: Object.freeze([Resource.LIVESTOCK, Resource.GAME]),
  [Biome.RAINFOREST]: Object.freeze([Resource.TIMBER, Resource.HERBS, Resource.GAME]),
  [Biome.MOUNTAINS]: Object.freeze([Resource.STONE, Resource.ORE]),
});

const RESOURCE_ACTIVITIES = Object.freeze({
  [Resource.TIMBER]: Activity.LOGGING,
  [Resource.STONE]: Activity.MINING,
  [Resource.ORE]: Activity.MINING,
  [Resource.GRAIN]: Activity.FARMING,
  [Resource.LIVESTOCK]: Activity.HERDING,
  [Resource.FISH]: Activity.FISHING,
  [Resource.GAME]: Activity.HUNTING,
  [Resource.FURS]: Activity.HUNTING,
  [Resource.HERBS]: Activity.GATHERING,
  [Resource.SALT]: Activity.GATHERING,
});

export function resourcesOf(biomes) {
  const counts = new Map();
  biomes.forEach((biome) => BIOME_RESOURCES[biome].forEach((resource) => counts.set(resource, (counts.get(resource) ?? 0) + 1)));
  return Object.freeze(Object.fromEntries([...counts.entries()].sort(([a], [b]) => a.localeCompare(b))));
}

export function activityWeights(resources) {
  const weights = {};
  Object.entries(resources).forEach(([resource, amount]) => {
    const activity = RESOURCE_ACTIVITIES[resource];
    weights[activity] = (weights[activity] ?? 0) + amount;
  });
  return weights;
}

export function primaryActivities(resources, count = 2) {
  return Object.entries(activityWeights(resources))
    .sort(([a, wa], [b, wb]) => wb - wa || a.localeCompare(b))
    .slice(0, count)
    .map(([activity]) => activity);
}
