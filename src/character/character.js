import { baseScoresProblem } from './abilityGeneration.js';
import { abilityIncreaseProblem, applyAbilityIncreases } from './abilityIncrease.js';
import { BACKGROUNDS } from './backgrounds.js';
import { CLASSES, findSubclass } from './classes.js';
import { SPECIES, resolveSpeciesTraits } from './species.js';
import { speciesChoiceProblem } from './speciesChoices.js';
import { appearanceProblem } from '../appearance/appearance.js';
import { cantripsProblem } from '../magic/spellcasting.js';

export const MAX_NAME_LENGTH = 24;
const STARTING_LEVEL = 1;

export function nameProblem(name) {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (trimmed.length === 0) return 'Dê um nome ao personagem.';
  if (trimmed.length > MAX_NAME_LENGTH) return `O nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`;
  return null;
}

export function originProblems(draft) {
  if (!SPECIES[draft.species]) return [`Espécie desconhecida: ${draft.species}.`];
  if (resolveSpeciesTraits(draft.species, draft.lineage) === null) {
    return [`Linhagem inválida para ${SPECIES[draft.species].name}.`];
  }
  return [];
}

export function classProblems(draft) {
  if (!CLASSES[draft.characterClass]) return [`Classe desconhecida: ${draft.characterClass}.`];
  if (findSubclass(draft.characterClass, draft.subclass) === null) {
    return [`Subclasse inválida para ${CLASSES[draft.characterClass].name}.`];
  }
  return [];
}

export function abilityProblems(draft) {
  const background = BACKGROUNDS[draft.background];
  const base = baseScoresProblem({ method: draft.abilityMethod, scores: draft.baseScores, pool: draft.abilityPool });
  const increase = background
    ? abilityIncreaseProblem(background, draft.abilityIncreases ?? {})
    : `Antecedente desconhecido: ${draft.background}.`;
  return [base, increase].filter((problem) => problem !== null);
}

export function backgroundProblems(draft) {
  if (!BACKGROUNDS[draft.background]) return [`Antecedente desconhecido: ${draft.background}.`];
  if (resolveSpeciesTraits(draft.species, draft.lineage) === null) return [];
  const problem = speciesChoiceProblem(draft);
  return problem === null ? [] : [problem];
}

export function appearanceProblems(draft) {
  if (originProblems(draft).length > 0) return [];
  const problem = appearanceProblem(draft);
  return problem === null ? [] : [problem];
}

export function spellProblems(draft) {
  if (!CLASSES[draft.characterClass]) return [];
  const problem = cantripsProblem(draft.characterClass, draft.cantrips);
  return problem === null ? [] : [problem];
}

function draftProblems(draft) {
  const problems = [
    nameProblem(draft.name),
    ...originProblems(draft),
    ...classProblems(draft),
    ...backgroundProblems(draft),
    ...abilityProblems(draft),
    ...appearanceProblems(draft),
    ...spellProblems(draft),
  ].filter((problem) => problem !== null);
  return [...new Set(problems)];
}

export function createCharacter(draft) {
  const problems = draftProblems(draft);
  if (problems.length > 0) return { ok: false, problems };
  const character = Object.freeze({
    name: draft.name.trim(),
    level: STARTING_LEVEL,
    species: draft.species,
    lineage: draft.lineage,
    characterClass: draft.characterClass,
    subclass: draft.subclass,
    background: draft.background,
    skillChoice: draft.skillChoice,
    featChoice: draft.featChoice,
    size: draft.size,
    spellAbility: draft.spellAbility,
    appearance: Object.freeze({ ...draft.appearance }),
    cantrips: Object.freeze([...draft.cantrips]),
    abilityScores: Object.freeze(applyAbilityIncreases(draft.baseScores, draft.abilityIncreases)),
  });
  return { ok: true, character };
}
