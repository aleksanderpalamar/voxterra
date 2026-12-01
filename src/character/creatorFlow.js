import { BACKGROUNDS } from './backgrounds.js';
import { abilityProblems, classProblems, createCharacter, nameProblem, originProblems } from './character.js';

export const CreatorStep = Object.freeze({
  SPECIES: 'species',
  CLASS: 'class',
  BACKGROUND: 'background',
  ABILITIES: 'abilities',
  NAME: 'name',
  REVIEW: 'review',
});

export const CREATOR_STEPS = Object.freeze(Object.values(CreatorStep));

function firstOf(problems) {
  return problems[0] ?? null;
}

const STEP_PROBLEMS = Object.freeze({
  [CreatorStep.SPECIES]: (draft) => firstOf(originProblems(draft)),
  [CreatorStep.CLASS]: (draft) => firstOf(classProblems(draft)),
  [CreatorStep.BACKGROUND]: (draft) =>
    (BACKGROUNDS[draft.background] ? null : `Antecedente desconhecido: ${draft.background}.`),
  [CreatorStep.ABILITIES]: (draft) => firstOf(abilityProblems(draft)),
  [CreatorStep.NAME]: (draft) => nameProblem(draft.name),
  [CreatorStep.REVIEW]: (draft) => {
    const result = createCharacter(draft);
    return result.ok ? null : result.problems[0];
  },
});

export function stepProblem(step, draft) {
  return STEP_PROBLEMS[step](draft);
}
