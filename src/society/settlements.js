import { CULTURES, cultureWeights } from './cultures.js';
import { Activity, primaryActivities, resourcesOf } from './economy.js';
import { factionIdOf } from './factions.js';
import { placeName } from './names.js';
import { Salt, pickWeighted, randomBetween, seededRandom } from './seeding.js';
import { regionId } from './regions.js';

export const SettlementSize = Object.freeze({
  HAMLET: 'hamlet',
  VILLAGE: 'village',
  TOWN: 'town',
});

const SIZE_WEIGHTS = Object.freeze({ [SettlementSize.HAMLET]: 5, [SettlementSize.VILLAGE]: 3, [SettlementSize.TOWN]: 1 });

export const POPULATION_RANGES = Object.freeze({
  [SettlementSize.HAMLET]: Object.freeze([6, 12]),
  [SettlementSize.VILLAGE]: Object.freeze([13, 30]),
  [SettlementSize.TOWN]: Object.freeze([31, 60]),
});

const SIZE_PLANS = Object.freeze({
  [SettlementSize.HAMLET]: Object.freeze({ primaries: 1, extras: Object.freeze([]) }),
  [SettlementSize.VILLAGE]: Object.freeze({ primaries: 2, extras: Object.freeze([Activity.CRAFTING]) }),
  [SettlementSize.TOWN]: Object.freeze({ primaries: 2, extras: Object.freeze([Activity.CRAFTING, Activity.TRADE]) }),
});

export function settlementId(regionX, regionZ, cellIndex) {
  return `s:${regionX}:${regionZ}:${cellIndex}`;
}

export function parseSettlementId(id) {
  const match = /^s:(-?\d+):(-?\d+):(\d+)$/.exec(id);
  if (match === null) return null;
  return { regionX: Number(match[1]), regionZ: Number(match[2]), cellIndex: Number(match[3]) };
}

function activitiesFor(resources, size) {
  const plan = SIZE_PLANS[size];
  return Object.freeze([...primaryActivities(resources, plan.primaries), ...plan.extras]);
}

export function foundSettlement(seed, region, cell, site) {
  const { regionX, regionZ } = region;
  const random = seededRandom(seed, Salt.SETTLEMENT, regionX, regionZ, cell.index);
  const culture = pickWeighted(random, cultureWeights(site.biome));
  const size = pickWeighted(random, SIZE_WEIGHTS);
  const [minimum, maximum] = POPULATION_RANGES[size];
  const resources = resourcesOf(site.surroundings);
  return Object.freeze({
    id: settlementId(regionX, regionZ, cell.index),
    regionId: regionId(regionX, regionZ),
    regionX,
    regionZ,
    cellIndex: cell.index,
    name: placeName(random, CULTURES[culture].naming),
    position: Object.freeze({ x: site.x, y: site.surfaceY + 1, z: site.z }),
    biome: site.biome,
    culture,
    architecture: CULTURES[culture].architecture,
    size,
    population: randomBetween(random, minimum, maximum),
    resources,
    activities: activitiesFor(resources, size),
    factionId: factionIdOf(regionX, regionZ, culture),
  });
}
