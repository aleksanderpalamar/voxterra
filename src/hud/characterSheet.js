import { ABILITIES } from '../character/abilities.js';
import { BACKGROUNDS } from '../character/backgrounds.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { ORIGIN_FEATS } from '../character/feats.js';
import { SKILLS } from '../character/skills.js';
import { SPECIES, SpeciesFeature, resolveSpeciesTraits } from '../character/species.js';
import { SPELLS } from '../magic/spells.js';
import { DAMAGE_NAMES } from '../ui/spellLabels.js';
import { SIZE_NAMES } from '../ui/speciesStepView.js';
import { ABILITY_LABELS, formatDistance, formatModifier, originName } from '../ui/characterLabels.js';

const NO_DARKVISION = '—';

const FEATURE_NAMES = Object.freeze({
  [SpeciesFeature.ADRENALINE_RUSH]: 'Adrenaline Rush',
  [SpeciesFeature.RELENTLESS_ENDURANCE]: 'Relentless Endurance',
  [SpeciesFeature.BREATH_WEAPON]: 'Breath Weapon',
  [SpeciesFeature.LUCK]: 'Luck',
  [SpeciesFeature.BRAVE]: 'Brave',
  [SpeciesFeature.HALFLING_NIMBLENESS]: 'Halfling Nimbleness',
  [SpeciesFeature.NATURALLY_STEALTHY]: 'Naturally Stealthy',
  [SpeciesFeature.GNOMISH_CUNNING]: 'Gnomish Cunning',
});

function speciesOrigin(character) {
  const species = SPECIES[character.species];
  const lineage = species.lineages[character.lineage];
  if (!lineage) return species.name;
  return lineage.name.includes(species.name) ? lineage.name : `${species.name} (${lineage.name})`;
}

function describeSpeciesTraits(character) {
  const traits = resolveSpeciesTraits(character.species, character.lineage);
  const parts = [SIZE_NAMES[character.size], ...SPECIES[character.species].features.map((feature) => FEATURE_NAMES[feature])];
  if (traits.resistances.length > 0) parts.push(`Resistência a ${traits.resistances.map((type) => DAMAGE_NAMES[type]).join(', ')}`);
  const spells = [...traits.cantrips.map((id) => SPELLS[id].name), ...traits.utilitySpells];
  if (spells.length > 0) parts.push(`Magias da espécie: ${spells.join(', ')}`);
  return parts.join(' · ');
}

function classOf(character) {
  const characterClass = CLASSES[character.characterClass];
  const subclass = characterClass.subclasses.find(({ id }) => id === character.subclass);
  return { characterClass, subclass };
}

export function describeCharacterBadge(character) {
  const { characterClass } = classOf(character);
  return { name: character.name, detail: `${speciesOrigin(character)} · ${characterClass.name} ${character.level}` };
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
      ['Espécie', describeSpeciesTraits(character)],
      ['Talentos', stats.feats.map((feat) => ORIGIN_FEATS[feat].name).join(', ')],
      ['Perícias', stats.skills.map(({ skill, bonus }) => `${SKILLS[skill].name} ${formatModifier(bonus)}`).join(', ')],
    ],
  };
}
