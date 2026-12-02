import { ABILITIES, mapAbilities } from './abilities.js';
import { AbilityMethod, STANDARD_ARRAY, rollAbilityPool } from './abilityGeneration.js';
import { IncreaseMode, splitIncreases, spreadIncreases } from './abilityIncrease.js';
import { BACKGROUNDS, Background } from './backgrounds.js';
import { CLASSES, CharacterClass } from './classes.js';
import { SPECIES, Species } from './species.js';
import { defaultSpeciesChoices } from './speciesChoices.js';
import { defaultAppearance } from '../appearance/appearance.js';
import { defaultCantrips } from '../magic/spellcasting.js';

const POINT_BUY_START = 8;

function scoresFromPool(pool) {
  return mapAbilities((ability) => pool[ABILITIES.indexOf(ability)]);
}

function firstLineage(speciesId) {
  return Object.keys(SPECIES[speciesId].lineages)[0] ?? null;
}

export function createDraft() {
  const background = BACKGROUNDS[Background.ACOLYTE];
  return {
    name: '',
    species: Species.HUMAN,
    lineage: null,
    characterClass: CharacterClass.WIZARD,
    subclass: CLASSES[CharacterClass.WIZARD].subclasses[0].id,
    background: background.id,
    abilityMethod: AbilityMethod.STANDARD_ARRAY,
    baseScores: scoresFromPool(STANDARD_ARRAY),
    abilityPool: null,
    abilityIncreases: splitIncreases(background.abilities[0], background.abilities[1]),
    appearance: defaultAppearance(Species.HUMAN, null),
    cantrips: defaultCantrips(CharacterClass.WIZARD),
    ...defaultSpeciesChoices(Species.HUMAN, background.id),
  };
}

export function withSpecies(draft, species) {
  const lineage = firstLineage(species);
  return {
    ...draft,
    species,
    lineage,
    appearance: defaultAppearance(species, lineage),
    ...defaultSpeciesChoices(species, draft.background),
  };
}

export function withLineage(draft, lineage) {
  return { ...draft, lineage, appearance: defaultAppearance(draft.species, lineage) };
}

export function withSkinTone(draft, skinTone) {
  return { ...draft, appearance: { ...draft.appearance, skinTone } };
}

export function withHairColor(draft, hairColor) {
  return { ...draft, appearance: { ...draft.appearance, hairColor } };
}

export function withClass(draft, characterClass) {
  return { ...draft, characterClass, subclass: CLASSES[characterClass].subclasses[0].id, cantrips: defaultCantrips(characterClass) };
}

export function withCantripToggled(draft, cantrip) {
  const cantrips = draft.cantrips.includes(cantrip) ? draft.cantrips.filter((id) => id !== cantrip) : [...draft.cantrips, cantrip];
  return { ...draft, cantrips };
}

export function withBackground(draft, backgroundId) {
  const { abilities } = BACKGROUNDS[backgroundId];
  return {
    ...draft,
    background: backgroundId,
    abilityIncreases: splitIncreases(abilities[0], abilities[1]),
    ...defaultSpeciesChoices(draft.species, backgroundId, draft),
  };
}

function startingScores(method, random) {
  switch (method) {
    case AbilityMethod.POINT_BUY:
      return { baseScores: mapAbilities(() => POINT_BUY_START), abilityPool: null };
    case AbilityMethod.RANDOM: {
      const pool = rollAbilityPool(random);
      return { baseScores: scoresFromPool(pool), abilityPool: pool };
    }
    default:
      return { baseScores: scoresFromPool(STANDARD_ARRAY), abilityPool: null };
  }
}

export function withAbilityMethod(draft, abilityMethod, random) {
  return { ...draft, abilityMethod, ...startingScores(abilityMethod, random) };
}

export function assignFromPool(draft, ability, score) {
  const previous = draft.baseScores[ability];
  const holder = ABILITIES.find((other) => other !== ability && draft.baseScores[other] === score);
  const baseScores = { ...draft.baseScores, [ability]: score };
  if (holder !== undefined) baseScores[holder] = previous;
  return { ...draft, baseScores };
}

export function withPointBuyScore(draft, ability, score) {
  return { ...draft, baseScores: { ...draft.baseScores, [ability]: score } };
}

export function increaseModeOf(draft) {
  return Object.values(draft.abilityIncreases).includes(2) ? IncreaseMode.SPLIT : IncreaseMode.SPREAD;
}

export function withIncreaseMode(draft, mode) {
  if (mode === IncreaseMode.SPREAD) {
    return { ...draft, abilityIncreases: spreadIncreases(BACKGROUNDS[draft.background]) };
  }
  return withBackground(draft, draft.background);
}

function splitRoles(increases) {
  const entries = Object.entries(increases);
  return {
    primary: entries.find(([, bonus]) => bonus === 2)?.[0],
    secondary: entries.find(([, bonus]) => bonus === 1)?.[0],
  };
}

export function withSplitIncrease(draft, role, ability) {
  const roles = splitRoles(draft.abilityIncreases);
  const other = role === 'primary' ? 'secondary' : 'primary';
  const next = { ...roles, [role]: ability };
  if (roles[other] === ability) next[other] = roles[role];
  return { ...draft, abilityIncreases: splitIncreases(next.primary, next.secondary) };
}
