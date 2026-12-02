import { Species } from '../character/species.js';
import { Biome } from '../world/biomes.js';

export const Culture = Object.freeze({
  SYLVAN_CIRCLE: 'sylvan-circle',
  DEEP_HOLD: 'deep-hold',
  RIVER_FOLK: 'river-folk',
  STEPPE_CLANS: 'steppe-clans',
  SAND_CARAVANS: 'sand-caravans',
  FROST_KIN: 'frost-kin',
  CROWN_MARCHES: 'crown-marches',
  TIDE_WARDENS: 'tide-wardens',
});

export const Architecture = Object.freeze({
  TREETOP_LODGES: 'treetop-lodges',
  CARVED_HALLS: 'carved-halls',
  TIMBER_HOUSES: 'timber-houses',
  HIDE_TENTS: 'hide-tents',
  ADOBE_COURTS: 'adobe-courts',
  LONGHOUSES: 'longhouses',
  STONE_TOWNS: 'stone-towns',
  STILT_HOUSES: 'stilt-houses',
});

export const Government = Object.freeze({
  MONARCHY: 'monarchy',
  CHIEFTAINCY: 'chieftaincy',
  ELDER_COUNCIL: 'elder-council',
  GUILD_CHARTER: 'guild-charter',
  ASSEMBLY: 'assembly',
  THEOCRACY: 'theocracy',
});

export const NamingTradition = Object.freeze({
  LILTING: 'lilting',
  STONEBORN: 'stoneborn',
  HEARTH: 'hearth',
  WINDSWEPT: 'windswept',
});

export const BASE_BIOME_AFFINITY = 0.5;

function species(overrides) {
  return Object.freeze(Object.fromEntries(Object.values(Species).map((id) => [id, overrides[id] ?? 1])));
}

function culture(id, name, { biomes, people, governments, architecture, naming }) {
  return Object.freeze({ id, name, biomes: Object.freeze(biomes), species: species(people), governments: Object.freeze(governments), architecture, naming });
}

export const CULTURES = Object.freeze({
  [Culture.SYLVAN_CIRCLE]: culture(Culture.SYLVAN_CIRCLE, 'Sylvan Circle', {
    biomes: { [Biome.FOREST]: 6, [Biome.RAINFOREST]: 4, [Biome.TAIGA]: 2 },
    people: { [Species.ELF]: 6, [Species.HUMAN]: 2, [Species.HALFLING]: 2, [Species.GNOME]: 2 },
    governments: { [Government.ELDER_COUNCIL]: 4, [Government.THEOCRACY]: 2, [Government.ASSEMBLY]: 1 },
    architecture: Architecture.TREETOP_LODGES,
    naming: NamingTradition.LILTING,
  }),
  [Culture.DEEP_HOLD]: culture(Culture.DEEP_HOLD, 'Deep Hold', {
    biomes: { [Biome.MOUNTAINS]: 8, [Biome.TAIGA]: 1, [Biome.TUNDRA]: 1 },
    people: { [Species.DWARF]: 6, [Species.GNOME]: 2, [Species.HUMAN]: 2 },
    governments: { [Government.MONARCHY]: 3, [Government.GUILD_CHARTER]: 3, [Government.ELDER_COUNCIL]: 2 },
    architecture: Architecture.CARVED_HALLS,
    naming: NamingTradition.STONEBORN,
  }),
  [Culture.RIVER_FOLK]: culture(Culture.RIVER_FOLK, 'River Folk', {
    biomes: { [Biome.PLAINS]: 4, [Biome.BEACH]: 3, [Biome.FOREST]: 2, [Biome.SAVANNA]: 1 },
    people: { [Species.HUMAN]: 4, [Species.HALFLING]: 4, [Species.GNOME]: 2 },
    governments: { [Government.ASSEMBLY]: 3, [Government.ELDER_COUNCIL]: 2, [Government.GUILD_CHARTER]: 2 },
    architecture: Architecture.TIMBER_HOUSES,
    naming: NamingTradition.HEARTH,
  }),
  [Culture.STEPPE_CLANS]: culture(Culture.STEPPE_CLANS, 'Steppe Clans', {
    biomes: { [Biome.SAVANNA]: 5, [Biome.PLAINS]: 3, [Biome.DESERT]: 1, [Biome.TUNDRA]: 1 },
    people: { [Species.ORC]: 4, [Species.HUMAN]: 3, [Species.DRAGONBORN]: 2 },
    governments: { [Government.CHIEFTAINCY]: 5, [Government.ELDER_COUNCIL]: 2 },
    architecture: Architecture.HIDE_TENTS,
    naming: NamingTradition.WINDSWEPT,
  }),
  [Culture.SAND_CARAVANS]: culture(Culture.SAND_CARAVANS, 'Sand Caravans', {
    biomes: { [Biome.DESERT]: 6, [Biome.SAVANNA]: 3, [Biome.BEACH]: 1 },
    people: { [Species.HUMAN]: 3, [Species.DRAGONBORN]: 3, [Species.TIEFLING]: 3 },
    governments: { [Government.GUILD_CHARTER]: 4, [Government.MONARCHY]: 2 },
    architecture: Architecture.ADOBE_COURTS,
    naming: NamingTradition.WINDSWEPT,
  }),
  [Culture.FROST_KIN]: culture(Culture.FROST_KIN, 'Frost Kin', {
    biomes: { [Biome.TUNDRA]: 5, [Biome.TAIGA]: 5, [Biome.MOUNTAINS]: 2 },
    people: { [Species.HUMAN]: 3, [Species.DWARF]: 3, [Species.ORC]: 3 },
    governments: { [Government.CHIEFTAINCY]: 3, [Government.ELDER_COUNCIL]: 3 },
    architecture: Architecture.LONGHOUSES,
    naming: NamingTradition.STONEBORN,
  }),
  [Culture.CROWN_MARCHES]: culture(Culture.CROWN_MARCHES, 'Crown Marches', {
    biomes: { [Biome.PLAINS]: 4, [Biome.FOREST]: 2, [Biome.SAVANNA]: 1, [Biome.BEACH]: 1 },
    people: { [Species.HUMAN]: 4, [Species.TIEFLING]: 2, [Species.DWARF]: 2, [Species.ELF]: 2 },
    governments: { [Government.MONARCHY]: 5, [Government.THEOCRACY]: 2 },
    architecture: Architecture.STONE_TOWNS,
    naming: NamingTradition.HEARTH,
  }),
  [Culture.TIDE_WARDENS]: culture(Culture.TIDE_WARDENS, 'Tide Wardens', {
    biomes: { [Biome.BEACH]: 6, [Biome.RAINFOREST]: 2 },
    people: { [Species.HUMAN]: 3, [Species.HALFLING]: 2, [Species.DRAGONBORN]: 2 },
    governments: { [Government.ELDER_COUNCIL]: 3, [Government.ASSEMBLY]: 2, [Government.THEOCRACY]: 1 },
    architecture: Architecture.STILT_HOUSES,
    naming: NamingTradition.LILTING,
  }),
});

export function cultureWeights(biome) {
  return Object.fromEntries(Object.values(CULTURES).map((entry) => [entry.id, entry.biomes[biome] ?? BASE_BIOME_AFFINITY]));
}
