import { Ability } from '../character/abilities.js';
import { SPECIES } from '../character/species.js';
import { allowedSizes } from '../character/speciesChoices.js';
import { paletteFor } from '../appearance/palettes.js';
import { CULTURES } from './cultures.js';
import { familyName, givenName } from './names.js';
import { STAT_BLOCKS, statsOfBlock } from './npcStatBlocks.js';
import { rollPersonality } from './personality.js';
import { PROFESSIONS, professionAt } from './professions.js';
import { Salt, pickOne, pickWeighted, seededRandom } from './seeding.js';

export const HOUSEHOLD_SIZE = 2;

export function npcId(settlementId, index) {
  return `${settlementId}:${index}`;
}

export function householdOf(index) {
  return Math.floor(index / HOUSEHOLD_SIZE);
}

function lineageOf(random, species) {
  const lineages = Object.keys(SPECIES[species].lineages);
  return lineages.length === 0 ? null : pickOne(random, lineages);
}

function appearanceOf(random, species, lineage) {
  const palette = paletteFor(species, lineage);
  return Object.freeze({ skinTone: pickOne(random, palette.skin).id, hairColor: pickOne(random, palette.hair).id });
}

function householdName(seed, settlement, index) {
  const random = seededRandom(seed, Salt.NPC, settlement.regionX, settlement.regionZ, settlement.cellIndex, -1 - householdOf(index));
  return familyName(random, CULTURES[settlement.culture].naming);
}

function inventoryOf(profession, statBlock) {
  return Object.freeze([...statBlock.gear, ...profession.goods]);
}

export function generateNpc(seed, settlement, index) {
  const random = seededRandom(seed, Salt.NPC, settlement.regionX, settlement.regionZ, settlement.cellIndex, index);
  const culture = CULTURES[settlement.culture];
  const species = pickWeighted(random, culture.species);
  const lineage = lineageOf(random, species);
  const profession = PROFESSIONS[professionAt(settlement, index)];
  const statBlock = STAT_BLOCKS[profession.statBlock];
  return Object.freeze({
    id: npcId(settlement.id, index),
    index,
    name: Object.freeze({ given: givenName(random, culture.naming), family: householdName(seed, settlement, index) }),
    species,
    lineage,
    size: pickOne(random, allowedSizes(species)),
    appearance: appearanceOf(random, species, lineage),
    personality: rollPersonality(random),
    profession: profession.id,
    statBlock: statBlock.id,
    abilityScores: statBlock.abilityScores,
    intelligence: statBlock.abilityScores[Ability.INTELLIGENCE],
    stats: statsOfBlock(statBlock.id),
    inventory: inventoryOf(profession, statBlock),
    household: householdOf(index),
    affiliation: Object.freeze({ npcId: npcId(settlement.id, index), settlementId: settlement.id, factionId: settlement.factionId }),
  });
}
