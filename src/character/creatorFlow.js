import {
  abilityProblems,
  appearanceProblems,
  spellProblems,
  backgroundProblems,
  classProblems,
  createCharacter,
  nameProblem,
  originProblems,
} from './character.js';

export const CreatorStep = Object.freeze({
  SPECIES: 'species',
  CLASS: 'class',
  BACKGROUND: 'background',
  ABILITIES: 'abilities',
  SPELLS: 'spells',
  APPEARANCE: 'appearance',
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
  [CreatorStep.BACKGROUND]: (draft) => firstOf(backgroundProblems(draft)),
  [CreatorStep.ABILITIES]: (draft) => firstOf(abilityProblems(draft)),
  [CreatorStep.SPELLS]: (draft) => firstOf(spellProblems(draft)),
  [CreatorStep.APPEARANCE]: (draft) => firstOf(appearanceProblems(draft)),
  [CreatorStep.NAME]: (draft) => nameProblem(draft.name),
  [CreatorStep.REVIEW]: (draft) => {
    const result = createCharacter(draft);
    return result.ok ? null : result.problems[0];
  },
});

export function stepProblem(step, draft) {
  return STEP_PROBLEMS[step](draft);
}
