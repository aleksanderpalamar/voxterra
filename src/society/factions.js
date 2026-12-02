import { CULTURES, Culture, Government } from './cultures.js';
import { regionId } from './regions.js';
import { Salt, pickWeighted, seededRandom } from './seeding.js';

export const FactionKind = Object.freeze({
  KINGDOM: 'kingdom',
  CLAN: 'clan',
  TRIBE: 'tribe',
  GUILD: 'guild',
  COMMUNITY: 'community',
});

export const Goal = Object.freeze({
  PROSPERITY: 'prosperity',
  EXPANSION: 'expansion',
  SECURITY: 'security',
  TRADE: 'trade',
  TRADITION: 'tradition',
  KNOWLEDGE: 'knowledge',
  DEVOTION: 'devotion',
});

export const GOVERNMENT_KINDS = Object.freeze({
  [Government.MONARCHY]: FactionKind.KINGDOM,
  [Government.CHIEFTAINCY]: FactionKind.TRIBE,
  [Government.ELDER_COUNCIL]: FactionKind.CLAN,
  [Government.GUILD_CHARTER]: FactionKind.GUILD,
  [Government.ASSEMBLY]: FactionKind.COMMUNITY,
  [Government.THEOCRACY]: FactionKind.COMMUNITY,
});

const GOVERNMENT_GOALS = Object.freeze({
  [Government.MONARCHY]: { [Goal.EXPANSION]: 3, [Goal.SECURITY]: 2 },
  [Government.CHIEFTAINCY]: { [Goal.SECURITY]: 3, [Goal.TRADITION]: 2 },
  [Government.ELDER_COUNCIL]: { [Goal.TRADITION]: 3, [Goal.KNOWLEDGE]: 2 },
  [Government.GUILD_CHARTER]: { [Goal.TRADE]: 4, [Goal.PROSPERITY]: 2 },
  [Government.ASSEMBLY]: { [Goal.PROSPERITY]: 3, [Goal.TRADE]: 2 },
  [Government.THEOCRACY]: { [Goal.DEVOTION]: 4, [Goal.TRADITION]: 1 },
});

const KIND_TITLES = Object.freeze({
  [FactionKind.KINGDOM]: (seat) => `Kingdom of ${seat}`,
  [FactionKind.CLAN]: (seat) => `${seat} Clan`,
  [FactionKind.TRIBE]: (seat) => `${seat} Tribe`,
  [FactionKind.GUILD]: (seat) => `${seat} Guild`,
  [FactionKind.COMMUNITY]: (seat) => `Commons of ${seat}`,
});

const CULTURE_ORDER = Object.freeze(Object.values(Culture));

export function factionIdOf(regionX, regionZ, culture) {
  return `f:${regionX}:${regionZ}:${culture}`;
}

function goalWeights(government) {
  const weights = Object.fromEntries(Object.values(Goal).map((goal) => [goal, 1]));
  Object.entries(GOVERNMENT_GOALS[government]).forEach(([goal, bonus]) => { weights[goal] += bonus; });
  return weights;
}

function pickGoals(random, government) {
  const weights = goalWeights(government);
  const first = pickWeighted(random, weights);
  return Object.freeze([first, pickWeighted(random, { ...weights, [first]: 0 })]);
}

function seatOf(settlements) {
  return [...settlements].sort((a, b) => b.population - a.population || a.id.localeCompare(b.id))[0];
}

function pooledResources(settlements) {
  const pool = {};
  settlements.forEach((settlement) => Object.entries(settlement.resources)
    .forEach(([resource, amount]) => { pool[resource] = (pool[resource] ?? 0) + amount; }));
  return Object.freeze(Object.fromEntries(Object.entries(pool).sort(([a], [b]) => a.localeCompare(b))));
}

export function formFaction(seed, region, culture, settlements) {
  const random = seededRandom(seed, Salt.FACTION, region.regionX, region.regionZ, CULTURE_ORDER.indexOf(culture));
  const government = pickWeighted(random, CULTURES[culture].governments);
  const kind = GOVERNMENT_KINDS[government];
  const seat = seatOf(settlements);
  return Object.freeze({
    id: factionIdOf(region.regionX, region.regionZ, culture),
    name: KIND_TITLES[kind](seat.name),
    culture,
    government,
    kind,
    goals: pickGoals(random, government),
    resources: pooledResources(settlements),
    territory: Object.freeze({
      regionId: regionId(region.regionX, region.regionZ),
      seat: seat.id,
      settlements: Object.freeze(settlements.map((settlement) => settlement.id).sort()),
    }),
  });
}
