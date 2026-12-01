import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Background } from '../src/character/backgrounds.js';
import { OriginFeat } from '../src/character/feats.js';
import { SKILLS, Skill } from '../src/character/skills.js';
import { Species } from '../src/character/species.js';
import {
  allowedFeats,
  allowedSkills,
  defaultSpeciesChoices,
  speciesChoiceProblem,
} from '../src/character/speciesChoices.js';

function choices(species, background, skillChoice, featChoice) {
  return { species, background, skillChoice, featChoice };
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
  assert.deepEqual(defaultSpeciesChoices(Species.DWARF, Background.SAGE), { skillChoice: null, featChoice: null });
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
  });
  assert.deepEqual(defaultSpeciesChoices(Species.ELF, Background.ACOLYTE), { skillChoice: Skill.PERCEPTION, featChoice: null });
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
