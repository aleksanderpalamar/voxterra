import { ABILITIES, isAbilityScores } from './abilities.js';
import { BACKGROUNDS } from './backgrounds.js';
import { nameProblem } from './character.js';
import { findSubclass } from './classes.js';
import { resolveSpeciesTraits } from './species.js';

const SUPPORTED_LEVEL = 1;
const MIN_SCORE = 3;
const MAX_SCORE = 20;

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

function scoresInRange(scores) {
  return isAbilityScores(scores) && ABILITIES.every((ability) => scores[ability] >= MIN_SCORE && scores[ability] <= MAX_SCORE);
}

function isValidRecord(raw) {
  return nameProblem(raw.name) === null
    && raw.name === raw.name.trim()
    && raw.level === SUPPORTED_LEVEL
    && resolveSpeciesTraits(raw.species, raw.lineage) !== null
    && findSubclass(raw.characterClass, raw.subclass) !== null
    && BACKGROUNDS[raw.background] !== undefined
    && scoresInRange(raw.abilityScores);
}

export function parseCharacter(raw) {
  if (!isRecord(raw) || !isValidRecord(raw)) return null;
  return Object.freeze({
    name: raw.name,
    level: raw.level,
    species: raw.species,
    lineage: raw.lineage,
    characterClass: raw.characterClass,
    subclass: raw.subclass,
    background: raw.background,
    abilityScores: Object.freeze(Object.fromEntries(ABILITIES.map((ability) => [ability, raw.abilityScores[ability]]))),
  });
}
