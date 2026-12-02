import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Background } from '../src/character/backgrounds.js';
import { OriginFeat } from '../src/character/feats.js';
import { SKILLS, Skill } from '../src/character/skills.js';
import { Species } from '../src/character/species.js';
import {
  allowedSizes,
  allowedSpellAbilities,
  allowedFeats,
  allowedSkills,
  defaultSpeciesChoices,
  speciesChoiceProblem,
} from '../src/character/speciesChoices.js';

function choices(species, background, skillChoice, featChoice, size = 'medium', spellAbility = null) {
  return { species, background, skillChoice, featChoice, size, spellAbility };
}

test('Keen Senses do Elfo oferece Insight, Perception ou Survival', () => {
  assert.deepEqual(allowedSkills(Species.ELF, Background.SOLDIER), [Skill.INSIGHT, Skill.PERCEPTION, Skill.SURVIVAL]);
});

test('Skillful do Human oferece qualquer perícia fora do antecedente', () => {
  const skills = allowedSkills(Species.HUMAN, Background.SOLDIER);
  assert.equal(skills.length, Object.keys(SKILLS).length - 2);
  assert.ok(!skills.includes(Skill.ATHLETICS) && !skills.includes(Skill.INTIMIDATION));
});

test('perícias já dadas pelo antecedente ficam fora das opções da espécie', () => {
  assert.deepEqual(allowedSkills(Species.ELF, Background.ACOLYTE), [Skill.PERCEPTION, Skill.SURVIVAL]);
});

test('anões e orcs não fazem escolhas de espécie', () => {
  assert.deepEqual(allowedSkills(Species.DWARF, Background.SAGE), []);
  assert.deepEqual(allowedFeats(Species.ORC, Background.SAGE), []);
  assert.deepEqual(defaultSpeciesChoices(Species.DWARF, Background.SAGE), { skillChoice: null, featChoice: null, size: 'medium', spellAbility: null });
});

test('Versatile do Human não repete o talento do antecedente', () => {
  const feats = allowedFeats(Species.HUMAN, Background.CRIMINAL);
  assert.ok(!feats.includes(OriginFeat.ALERT));
  assert.ok(feats.includes(OriginFeat.SKILLED));
  assert.ok(feats.includes(OriginFeat.MAGIC_INITIATE_DRUID));
});

test('defaultSpeciesChoices sugere Skilled e a primeira perícia livre', () => {
  assert.deepEqual(defaultSpeciesChoices(Species.HUMAN, Background.SOLDIER), {
    skillChoice: Skill.ACROBATICS,
    featChoice: OriginFeat.SKILLED,
    size: 'medium',
    spellAbility: null,
  });
  assert.deepEqual(defaultSpeciesChoices(Species.ELF, Background.ACOLYTE), { skillChoice: Skill.PERCEPTION, featChoice: null, size: 'medium', spellAbility: null });
});

test('speciesChoiceProblem valida perícia e talento conforme a espécie', () => {
  assert.equal(speciesChoiceProblem(choices(Species.HUMAN, Background.SOLDIER, Skill.STEALTH, OriginFeat.ALERT)), null);
  assert.equal(speciesChoiceProblem(choices(Species.DWARF, Background.SOLDIER, null, null)), null);
  assert.match(speciesChoiceProblem(choices(Species.ELF, Background.SOLDIER, Skill.ARCANA, null)), /perícia/i);
  assert.match(speciesChoiceProblem(choices(Species.HUMAN, Background.SOLDIER, Skill.ATHLETICS, OriginFeat.ALERT)), /perícia/i);
  assert.match(speciesChoiceProblem(choices(Species.HUMAN, Background.SOLDIER, Skill.STEALTH, OriginFeat.SAVAGE_ATTACKER)), /talento/i);
  assert.match(speciesChoiceProblem(choices(Species.DWARF, Background.SOLDIER, Skill.STEALTH, null)), /perícia/i);
  assert.match(speciesChoiceProblem(choices(Species.ORC, Background.SOLDIER, null, OriginFeat.ALERT)), /talento/i);
});

test('Halfling e Gnome são pequenos; Human e Tiefling escolhem o tamanho; Gnome e Tiefling escolhem o atributo de conjuração', () => {
  assert.deepEqual(allowedSizes(Species.HALFLING), ['small']);
  assert.deepEqual(allowedSizes(Species.GNOME), ['small']);
  assert.deepEqual(allowedSizes(Species.HUMAN), ['medium', 'small']);
  assert.deepEqual(allowedSizes(Species.TIEFLING), ['medium', 'small']);
  assert.deepEqual(allowedSizes(Species.DRAGONBORN), ['medium']);
  assert.deepEqual(allowedSpellAbilities(Species.GNOME), ['intelligence', 'wisdom', 'charisma']);
  assert.deepEqual(allowedSpellAbilities(Species.DRAGONBORN), []);
  assert.deepEqual(defaultSpeciesChoices(Species.GNOME, Background.SAGE), { skillChoice: null, featChoice: null, size: 'small', spellAbility: 'intelligence' });
});

test('tamanho e atributo de conjuração são validados pela espécie', () => {
  assert.equal(speciesChoiceProblem(choices(Species.TIEFLING, Background.SAGE, null, null, 'small', 'charisma')), null);
  assert.match(speciesChoiceProblem(choices(Species.HALFLING, Background.SAGE, null, null, 'medium')), /tamanho/i);
  assert.match(speciesChoiceProblem(choices(Species.GNOME, Background.SAGE, null, null, 'small', null)), /conjuração/i);
  assert.match(speciesChoiceProblem(choices(Species.GNOME, Background.SAGE, null, null, 'small', 'strength')), /conjuração/i);
  assert.match(speciesChoiceProblem(choices(Species.DWARF, Background.SAGE, null, null, 'medium', 'wisdom')), /não conjura/i);
});
