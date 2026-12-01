import { ABILITIES, isAbilityScores } from './abilities.js';
import { BACKGROUNDS } from './backgrounds.js';
import { nameProblem } from './character.js';
import { findSubclass } from './classes.js';
import { resolveSpeciesTraits } from './species.js';
import { speciesChoiceProblem } from './speciesChoices.js';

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
    && speciesChoiceProblem(raw) === null
    && scoresInRange(raw.abilityScores);
}

function withChoiceDefaults(raw) {
  return { ...raw, skillChoice: raw.skillChoice ?? null, featChoice: raw.featChoice ?? null };
}

export function parseCharacter(input) {
  if (!isRecord(input)) return null;
  const raw = withChoiceDefaults(input);
  if (!isValidRecord(raw)) return null;
  return Object.freeze({
    name: raw.name,
    level: raw.level,
    species: raw.species,
    lineage: raw.lineage,
    characterClass: raw.characterClass,
    subclass: raw.subclass,
    background: raw.background,
    skillChoice: raw.skillChoice,
    featChoice: raw.featChoice,
    abilityScores: Object.freeze(Object.fromEntries(ABILITIES.map((ability) => [ability, raw.abilityScores[ability]]))),
  });
}
