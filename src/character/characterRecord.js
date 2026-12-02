import { ABILITIES, isAbilityScores } from './abilities.js';
import { BACKGROUNDS } from './backgrounds.js';
import { nameProblem } from './character.js';
import { findSubclass } from './classes.js';
import { resolveSpeciesTraits } from './species.js';
import { allowedSizes, speciesChoiceProblem } from './speciesChoices.js';
import { appearanceProblem, defaultAppearance } from '../appearance/appearance.js';
import { cantripsProblem, defaultCantrips } from '../magic/spellcasting.js';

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
    && appearanceProblem(raw) === null
    && cantripsProblem(raw.characterClass, raw.cantrips) === null
    && scoresInRange(raw.abilityScores);
}

function withChoiceDefaults(raw) {
  return {
    ...raw,
    skillChoice: raw.skillChoice ?? null,
    featChoice: raw.featChoice ?? null,
    size: raw.size ?? allowedSizes(raw.species)[0] ?? null,
    spellAbility: raw.spellAbility ?? null,
    appearance: raw.appearance ?? defaultAppearance(raw.species, raw.lineage),
    cantrips: raw.cantrips ?? defaultCantrips(raw.characterClass),
  };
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
    size: raw.size,
    spellAbility: raw.spellAbility,
    appearance: Object.freeze({ skinTone: raw.appearance.skinTone, hairColor: raw.appearance.hairColor }),
    cantrips: Object.freeze([...raw.cantrips]),
    abilityScores: Object.freeze(Object.fromEntries(ABILITIES.map((ability) => [ability, raw.abilityScores[ability]]))),
  });
}
