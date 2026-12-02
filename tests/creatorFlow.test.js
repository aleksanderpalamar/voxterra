import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDraft, withSpecies } from '../src/character/characterDraft.js';
import { CREATOR_STEPS, CreatorStep, stepProblem } from '../src/character/creatorFlow.js';
import { Species } from '../src/character/species.js';

test('as etapas seguem a ordem de criação do SRD e terminam na revisão', () => {
  assert.deepEqual(CREATOR_STEPS, [
    CreatorStep.SPECIES,
    CreatorStep.CLASS,
    CreatorStep.BACKGROUND,
    CreatorStep.ABILITIES,
    CreatorStep.SPELLS,
    CreatorStep.APPEARANCE,
    CreatorStep.NAME,
    CreatorStep.REVIEW,
  ]);
});

test('o rascunho inicial só fica bloqueado na etapa de nome', () => {
  const draft = createDraft();
  const blocked = CREATOR_STEPS.filter((step) => stepProblem(step, draft) !== null);
  assert.deepEqual(blocked, [CreatorStep.NAME, CreatorStep.REVIEW]);
});

test('cada etapa aponta o problema do seu próprio campo', () => {
  const draft = { ...createDraft(), name: 'Bruenor' };
  assert.match(stepProblem(CreatorStep.SPECIES, { ...withSpecies(draft, Species.ELF), lineage: null }), /linhagem/i);
  assert.match(stepProblem(CreatorStep.CLASS, { ...draft, subclass: 'hunter' }), /subclasse/i);
  assert.match(stepProblem(CreatorStep.BACKGROUND, { ...draft, background: 'noble' }), /antecedente/i);
  assert.match(stepProblem(CreatorStep.BACKGROUND, { ...draft, featChoice: 'magic-initiate-cleric' }), /talento/i);
  assert.match(stepProblem(CreatorStep.ABILITIES, { ...draft, abilityIncreases: {} }), /\+2\/\+1/);
  assert.match(stepProblem(CreatorStep.SPELLS, { ...draft, cantrips: [] }), /truques/);
  assert.match(stepProblem(CreatorStep.APPEARANCE, { ...draft, appearance: { skinTone: 'green', hairColor: 'black' } }), /pele/i);
  assert.equal(stepProblem(CreatorStep.NAME, draft), null);
  assert.equal(stepProblem(CreatorStep.REVIEW, draft), null);
});
