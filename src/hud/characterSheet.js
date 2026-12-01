import { ABILITIES } from '../character/abilities.js';
import { BACKGROUNDS } from '../character/backgrounds.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { ORIGIN_FEATS } from '../character/feats.js';
import { SKILLS } from '../character/skills.js';
import { SPECIES } from '../character/species.js';
import { ABILITY_LABELS, formatDistance, formatModifier, originName } from '../ui/characterLabels.js';

const NO_DARKVISION = '—';

function classOf(character) {
  const characterClass = CLASSES[character.characterClass];
  const subclass = characterClass.subclasses.find(({ id }) => id === character.subclass);
  return { characterClass, subclass };
}

export function describeCharacterBadge(character) {
  const species = SPECIES[character.species];
  const origin = species.lineages[character.lineage]?.name ?? species.name;
  const { characterClass } = classOf(character);
  return { name: character.name, detail: `${origin} · ${characterClass.name} ${character.level}` };
}

function describeAbilities(character, stats) {
  const { characterClass } = classOf(character);
  return ABILITIES.map((ability) => ({
    ...ABILITY_LABELS[ability],
    score: character.abilityScores[ability],
    modifier: formatModifier(stats.modifiers[ability]),
    save: formatModifier(stats.savingThrows[ability]),
    proficient: characterClass.savingThrows.includes(ability),
  }));
}

function describeCombat(stats) {
  return [
    ['PV', String(stats.hitPoints)],
    ['CA', String(stats.armorClass)],
    ['Iniciativa', formatModifier(stats.initiative)],
    ['Proficiência', formatModifier(stats.proficiencyBonus)],
    ['Deslocamento', formatDistance(stats.speed)],
    ['Visão no escuro', stats.darkvision > 0 ? formatDistance(stats.darkvision) : NO_DARKVISION],
  ];
}

export function describeCharacterSheet(character) {
  const stats = deriveStats(character);
  const { characterClass, subclass } = classOf(character);
  const background = BACKGROUNDS[character.background];
  return {
    title: character.name,
    subtitle: `${originName(character.species, character.lineage)} — ${characterClass.name} (${subclass.name}) · Nível ${character.level} — ${background.name}`,
    abilities: describeAbilities(character, stats),
    combat: describeCombat(stats),
    traits: [
      ['Talentos', stats.feats.map((feat) => ORIGIN_FEATS[feat].name).join(', ')],
      ['Perícias', stats.skills.map(({ skill, bonus }) => `${SKILLS[skill].name} ${formatModifier(bonus)}`).join(', ')],
    ],
  };
}
