import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITIES, Ability } from '../src/character/abilities.js';
import { BACKGROUNDS, Background } from '../src/character/backgrounds.js';
import { CLASSES, CharacterClass } from '../src/character/classes.js';
import { ORIGIN_FEATS, OriginFeat } from '../src/character/feats.js';
import { SKILLS, Skill } from '../src/character/skills.js';
import { ElfLineage, SPECIES, Species, SpeciesFeature, resolveSpeciesTraits } from '../src/character/species.js';

function movement(speciesId, lineageId) {
  const { speed, darkvision } = resolveSpeciesTraits(speciesId, lineageId);
  return { speed, darkvision };
}

test('as espécies têm 30 pés e a visão no escuro do SRD', () => {
  assert.deepEqual(Object.keys(SPECIES), [
    Species.HUMAN, Species.ELF, Species.DWARF, Species.ORC, Species.HALFLING, Species.GNOME, Species.DRAGONBORN, Species.TIEFLING,
  ]);
  assert.deepEqual(movement(Species.HUMAN, null), { speed: 30, darkvision: 0 });
  assert.deepEqual(movement(Species.DWARF, null), { speed: 30, darkvision: 120 });
  assert.deepEqual(movement(Species.ORC, null), { speed: 30, darkvision: 120 });
  assert.deepEqual(movement(Species.HALFLING, null), { speed: 30, darkvision: 0 });
});

test('linhagens élficas alteram deslocamento e visão no escuro', () => {
  assert.deepEqual(movement(Species.ELF, ElfLineage.HIGH_ELF), { speed: 30, darkvision: 60 });
  assert.deepEqual(movement(Species.ELF, ElfLineage.WOOD_ELF), { speed: 35, darkvision: 60 });
  assert.deepEqual(movement(Species.ELF, ElfLineage.DROW), { speed: 30, darkvision: 120 });
});

test('resolveSpeciesTraits exige linhagem só quando a espécie tem linhagens', () => {
  assert.equal(resolveSpeciesTraits(Species.ELF, null), null);
  assert.equal(resolveSpeciesTraits(Species.DWARF, ElfLineage.DROW), null);
  assert.equal(resolveSpeciesTraits('goblin', null), null);
});

test('classes iniciais seguem os traços centrais do SRD', () => {
  const summary = Object.values(CLASSES).map(({ id, hitDie, savingThrows, subclasses }) => [
    id, hitDie, savingThrows, subclasses.map((subclass) => subclass.name),
  ]);
  assert.deepEqual(summary, [
    [CharacterClass.WIZARD, 6, [Ability.INTELLIGENCE, Ability.WISDOM], ['Evoker']],
    [CharacterClass.DRUID, 8, [Ability.INTELLIGENCE, Ability.WISDOM], ['Circle of the Land']],
    [CharacterClass.RANGER, 10, [Ability.STRENGTH, Ability.DEXTERITY], ['Hunter']],
    [CharacterClass.FIGHTER, 10, [Ability.STRENGTH, Ability.CONSTITUTION], ['Champion']],
  ]);
});

test('subclasses do SRD são obtidas no nível 3', () => {
  const levels = Object.values(CLASSES).flatMap(({ subclasses }) => subclasses.map(({ level }) => level));
  assert.ok(levels.every((level) => level === 3));
});

test('antecedentes listam três habilidades, um talento e duas perícias', () => {
  assert.deepEqual(Object.keys(BACKGROUNDS), [Background.ACOLYTE, Background.CRIMINAL, Background.SAGE, Background.SOLDIER]);
  assert.deepEqual(BACKGROUNDS[Background.SOLDIER].abilities, [Ability.STRENGTH, Ability.DEXTERITY, Ability.CONSTITUTION]);
  assert.equal(BACKGROUNDS[Background.CRIMINAL].feat, OriginFeat.ALERT);
  assert.deepEqual(BACKGROUNDS[Background.SAGE].skills, [Skill.ARCANA, Skill.HISTORY]);
  for (const background of Object.values(BACKGROUNDS)) {
    assert.equal(background.abilities.length, 3, background.id);
    assert.ok(background.abilities.every((ability) => ABILITIES.includes(ability)), background.id);
    assert.equal(background.skills.length, 2, background.id);
    assert.ok(background.skills.every((skill) => SKILLS[skill]), background.id);
    assert.ok(ORIGIN_FEATS[background.feat], background.id);
  }
});

test('as 18 perícias do SRD têm a habilidade correspondente', () => {
  assert.equal(Object.keys(SKILLS).length, 18);
  assert.equal(SKILLS[Skill.ATHLETICS].ability, Ability.STRENGTH);
  assert.equal(SKILLS[Skill.SLEIGHT_OF_HAND].name, 'Sleight of Hand');
  assert.equal(SKILLS[Skill.PERCEPTION].ability, Ability.WISDOM);
  assert.ok(Object.values(SKILLS).every(({ ability }) => ABILITIES.includes(ability)));
});

test('talentos de origem do SRD incluem as três listas do Magic Initiate', () => {
  assert.deepEqual(Object.values(ORIGIN_FEATS).map(({ name }) => name), [
    'Alert',
    'Magic Initiate (Cleric)',
    'Magic Initiate (Druid)',
    'Magic Initiate (Wizard)',
    'Savage Attacker',
    'Skilled',
  ]);
});

test('traços de espécie: Dwarven Toughness, Adrenaline Rush e Relentless Endurance', () => {
  assert.equal(SPECIES[Species.DWARF].hitPointBonusPerLevel, 1);
  assert.equal(SPECIES[Species.HUMAN].hitPointBonusPerLevel, 0);
  assert.deepEqual(SPECIES[Species.ORC].features, [SpeciesFeature.ADRENALINE_RUSH, SpeciesFeature.RELENTLESS_ENDURANCE]);
  assert.deepEqual(SPECIES[Species.ELF].features, []);
});
