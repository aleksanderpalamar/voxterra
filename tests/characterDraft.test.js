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
  withHairColor,
  withLineage,
  withSkinTone,
} from '../src/character/characterDraft.js';
import { defaultAppearance } from '../src/appearance/appearance.js';
import { OriginFeat } from '../src/character/feats.js';
import { Skill } from '../src/character/skills.js';
import { ElfLineage, Species } from '../src/character/species.js';
import { speciesChoiceProblem } from '../src/character/speciesChoices.js';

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

test('a aparência acompanha a espécie e a linhagem escolhidas', () => {
  const draft = createDraft();
  assert.deepEqual(draft.appearance, defaultAppearance(Species.HUMAN, null));
  const elf = withSpecies({ ...draft, appearance: { skinTone: 'tan', hairColor: 'red' } }, Species.ELF);
  assert.deepEqual(elf.appearance, defaultAppearance(Species.ELF, ElfLineage.DROW));
  const wood = withLineage(elf, ElfLineage.WOOD_ELF);
  assert.equal(wood.lineage, ElfLineage.WOOD_ELF);
  assert.deepEqual(wood.appearance, defaultAppearance(Species.ELF, ElfLineage.WOOD_ELF));
});

test('withSkinTone e withHairColor trocam só a cor escolhida', () => {
  const draft = withHairColor(withSkinTone(createDraft(), 'deep'), 'blond');
  assert.deepEqual(draft.appearance, { skinTone: 'deep', hairColor: 'blond' });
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

test('o rascunho começa com escolhas de espécie válidas', () => {
  const draft = createDraft();
  assert.equal(draft.skillChoice, Skill.ACROBATICS);
  assert.equal(draft.featChoice, OriginFeat.SKILLED);
  assert.equal(speciesChoiceProblem(draft), null);
});

test('withSpecies troca as escolhas pelas da nova espécie, fora das perícias do Acolyte', () => {
  const elf = withSpecies(createDraft(), Species.ELF);
  assert.equal(elf.skillChoice, Skill.PERCEPTION);
  assert.equal(elf.featChoice, null);
  const dwarf = withSpecies(elf, Species.DWARF);
  assert.equal(dwarf.skillChoice, null);
});

test('withBackground mantém a escolha da espécie quando continua válida e corrige quando conflita', () => {
  const elf = { ...withSpecies(withBackground(createDraft(), Background.SOLDIER), Species.ELF), skillChoice: Skill.INSIGHT };
  assert.equal(withBackground(elf, Background.SAGE).skillChoice, Skill.INSIGHT);
  assert.equal(withBackground(elf, Background.ACOLYTE).skillChoice, Skill.PERCEPTION);
  const human = { ...withBackground(createDraft(), Background.SOLDIER), featChoice: OriginFeat.ALERT };
  assert.equal(withBackground(human, Background.CRIMINAL).featChoice, OriginFeat.SKILLED);
});
