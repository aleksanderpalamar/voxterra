import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from '../src/core/random.js';
import { AbilityMethod, STANDARD_ARRAY, baseScoresProblem } from '../src/character/abilityGeneration.js';
import { IncreaseMode, abilityIncreaseProblem } from '../src/character/abilityIncrease.js';
import { BACKGROUNDS, Background } from '../src/character/backgrounds.js';
import { CharacterClass } from '../src/character/classes.js';
import {
  assignFromPool,
  createDraft,
  increaseModeOf,
  withAbilityMethod,
  withBackground,
  withClass,
  withIncreaseMode,
  withPointBuyScore,
  withSpecies,
  withSplitIncrease,
} from '../src/character/characterDraft.js';
import { ElfLineage, Species } from '../src/character/species.js';

const random = () => createRandom(7);

function baseProblem(draft) {
  return baseScoresProblem({ method: draft.abilityMethod, scores: draft.baseScores, pool: draft.abilityPool });
}

test('createDraft começa com escolhas válidas e nome vazio', () => {
  const draft = createDraft();
  assert.equal(draft.name, '');
  assert.equal(draft.species, Species.HUMAN);
  assert.equal(draft.lineage, null);
  assert.equal(draft.subclass, 'evoker');
  assert.equal(draft.abilityMethod, AbilityMethod.STANDARD_ARRAY);
  assert.equal(baseProblem(draft), null);
  assert.equal(abilityIncreaseProblem(BACKGROUNDS[draft.background], draft.abilityIncreases), null);
});

test('withSpecies escolhe a primeira linhagem quando a espécie exige uma', () => {
  const elf = withSpecies(createDraft(), Species.ELF);
  assert.equal(elf.lineage, ElfLineage.DROW);
  assert.equal(withSpecies(elf, Species.DWARF).lineage, null);
});

test('withClass troca a subclasse para uma da nova classe', () => {
  assert.equal(withClass(createDraft(), CharacterClass.RANGER).subclass, 'hunter');
});

test('withBackground reinicia os aumentos com +2/+1 nas habilidades do antecedente', () => {
  const draft = withBackground(createDraft(), Background.SOLDIER);
  assert.deepEqual(draft.abilityIncreases, { strength: 2, dexterity: 1 });
});

test('withAbilityMethod gera valores iniciais válidos para cada método', () => {
  for (const method of Object.values(AbilityMethod)) {
    const draft = withAbilityMethod(createDraft(), method, random());
    assert.equal(baseProblem(draft), null, method);
  }
  const pointBuy = withAbilityMethod(createDraft(), AbilityMethod.POINT_BUY, random());
  assert.ok(Object.values(pointBuy.baseScores).every((score) => score === 8));
  const rolled = withAbilityMethod(createDraft(), AbilityMethod.RANDOM, random());
  assert.equal(rolled.abilityPool.length, 6);
});

test('assignFromPool troca valores entre habilidades para manter a distribuição válida', () => {
  const draft = createDraft();
  const current = draft.baseScores.strength;
  const updated = assignFromPool(draft, 'strength', 8);
  assert.equal(updated.baseScores.strength, 8);
  assert.equal(updated.baseScores.charisma, current);
  assert.equal(baseProblem(updated), null);
  assert.deepEqual(Object.values(updated.baseScores).sort((a, b) => b - a), [...STANDARD_ARRAY]);
});

test('withPointBuyScore altera somente a habilidade escolhida', () => {
  const draft = withPointBuyScore(withAbilityMethod(createDraft(), AbilityMethod.POINT_BUY, random()), 'wisdom', 15);
  assert.equal(draft.baseScores.wisdom, 15);
  assert.equal(draft.baseScores.strength, 8);
});

test('withIncreaseMode alterna entre +2/+1 e +1/+1/+1', () => {
  const draft = withBackground(createDraft(), Background.SAGE);
  const spread = withIncreaseMode(draft, IncreaseMode.SPREAD);
  assert.deepEqual(spread.abilityIncreases, { constitution: 1, intelligence: 1, wisdom: 1 });
  assert.equal(increaseModeOf(spread), IncreaseMode.SPREAD);
  const split = withIncreaseMode(spread, IncreaseMode.SPLIT);
  assert.deepEqual(split.abilityIncreases, { constitution: 2, intelligence: 1 });
  assert.equal(increaseModeOf(split), IncreaseMode.SPLIT);
});

test('withSplitIncrease troca os papéis quando a habilidade já recebe o outro aumento', () => {
  const draft = withBackground(createDraft(), Background.SAGE);
  const primary = withSplitIncrease(draft, 'primary', 'wisdom');
  assert.deepEqual(primary.abilityIncreases, { wisdom: 2, intelligence: 1 });
  const swapped = withSplitIncrease(primary, 'secondary', 'wisdom');
  assert.deepEqual(swapped.abilityIncreases, { intelligence: 2, wisdom: 1 });
});
