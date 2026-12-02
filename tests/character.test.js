import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AbilityMethod } from '../src/character/abilityGeneration.js';
import { Background } from '../src/character/backgrounds.js';
import { createCharacter } from '../src/character/character.js';
import { CharacterClass } from '../src/character/classes.js';
import { OriginFeat } from '../src/character/feats.js';
import { Skill } from '../src/character/skills.js';
import { ElfLineage, Species } from '../src/character/species.js';

function draft(overrides = {}) {
  return {
    name: '  Lirael  ',
    species: Species.ELF,
    lineage: ElfLineage.WOOD_ELF,
    characterClass: CharacterClass.RANGER,
    subclass: 'hunter',
    background: Background.SOLDIER,
    skillChoice: Skill.PERCEPTION,
    featChoice: null,
    size: 'medium',
    spellAbility: null,
    appearance: { skinTone: 'oak', hairColor: 'auburn' },
    cantrips: [],
    abilityMethod: AbilityMethod.STANDARD_ARRAY,
    baseScores: { strength: 12, dexterity: 15, constitution: 13, intelligence: 8, wisdom: 14, charisma: 10 },
    abilityPool: null,
    abilityIncreases: { dexterity: 2, constitution: 1 },
    ...overrides,
  };
}

function problemsOf(overrides) {
  const result = createCharacter(draft(overrides));
  assert.equal(result.ok, false);
  return result.problems.join('\n');
}

test('createCharacter monta a ficha de nível 1 com os atributos finais', () => {
  const result = createCharacter(draft());
  assert.equal(result.ok, true);
  assert.deepEqual(result.character, {
    name: 'Lirael',
    level: 1,
    species: Species.ELF,
    lineage: ElfLineage.WOOD_ELF,
    characterClass: CharacterClass.RANGER,
    subclass: 'hunter',
    background: Background.SOLDIER,
    skillChoice: Skill.PERCEPTION,
    featChoice: null,
    size: 'medium',
    spellAbility: null,
    appearance: { skinTone: 'oak', hairColor: 'auburn' },
    cantrips: [],
    abilityScores: { strength: 12, dexterity: 17, constitution: 14, intelligence: 8, wisdom: 14, charisma: 10 },
  });
  assert.ok(Object.isFrozen(result.character));
});

test('createCharacter recusa nome vazio ou longo demais', () => {
  assert.match(problemsOf({ name: '   ' }), /nome/i);
  assert.match(problemsOf({ name: 'x'.repeat(25) }), /24/);
});

test('createCharacter recusa espécie, linhagem, classe e antecedente inválidos', () => {
  assert.match(problemsOf({ species: 'goblin' }), /espécie/i);
  assert.match(problemsOf({ lineage: null }), /linhagem/i);
  assert.match(problemsOf({ characterClass: 'bard' }), /classe/i);
  assert.match(problemsOf({ background: 'noble' }), /antecedente/i);
});

test('createCharacter exige subclasse da classe escolhida', () => {
  assert.match(problemsOf({ subclass: 'champion' }), /subclasse/i);
});

test('createCharacter reúne os problemas de atributos', () => {
  const problems = problemsOf({
    baseScores: { strength: 15, dexterity: 15, constitution: 13, intelligence: 8, wisdom: 14, charisma: 10 },
    abilityIncreases: { wisdom: 2, dexterity: 1 },
  });
  assert.match(problems, /standard array/i);
  assert.match(problems, /antecedente/);
});

test('createCharacter aceita 18 rolado com +2, chegando ao máximo de 20', () => {
  const result = createCharacter(draft({
    abilityMethod: AbilityMethod.RANDOM,
    abilityPool: [18, 12, 11, 10, 9, 7],
    baseScores: { strength: 7, dexterity: 18, constitution: 12, intelligence: 11, wisdom: 10, charisma: 9 },
  }));
  assert.equal(result.ok, true);
  assert.equal(result.character.abilityScores.dexterity, 20);
});

test('createCharacter valida as escolhas de perícia e talento da espécie', () => {
  assert.match(problemsOf({ skillChoice: Skill.ARCANA }), /perícia/i);
  const human = { species: Species.HUMAN, lineage: null, skillChoice: Skill.STEALTH, appearance: { skinTone: 'tan', hairColor: 'red' } };
  assert.match(problemsOf({ ...human, featChoice: OriginFeat.SAVAGE_ATTACKER }), /talento/i);
  const result = createCharacter(draft({ ...human, featChoice: OriginFeat.SKILLED }));
  assert.equal(result.ok, true);
  assert.equal(result.character.featChoice, OriginFeat.SKILLED);
});

test('createCharacter exige uma aparência da paleta da linhagem', () => {
  assert.match(problemsOf({ appearance: { skinTone: 'slate', hairColor: 'auburn' } }), /pele/i);
  assert.match(problemsOf({ appearance: undefined }), /aparência/i);
});
