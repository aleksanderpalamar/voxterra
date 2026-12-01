import { baseScoresProblem } from './abilityGeneration.js';
import { abilityIncreaseProblem, applyAbilityIncreases } from './abilityIncrease.js';
import { BACKGROUNDS } from './backgrounds.js';
import { CLASSES, findSubclass } from './classes.js';
import { SPECIES, resolveSpeciesTraits } from './species.js';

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

function draftProblems(draft) {
  return [
    nameProblem(draft.name),
    ...originProblems(draft),
    ...classProblems(draft),
    ...abilityProblems(draft),
  ].filter((problem) => problem !== null);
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
    abilityScores: Object.freeze(applyAbilityIncreases(draft.baseScores, draft.abilityIncreases)),
  });
  return { ok: true, character };
}
