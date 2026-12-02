import { Ability } from './abilities.js';
import { OriginFeat } from './feats.js';
import { SKILLS, Skill } from './skills.js';
import { DRACONIC_ANCESTRIES, ELF_LINEAGES, FIENDISH_LEGACIES, GNOME_LINEAGES, UtilitySpell } from './speciesLineages.js';

export { DraconicAncestry, ElfLineage, FiendishLegacy, GnomeLineage, UtilitySpell } from './speciesLineages.js';

export const Species = Object.freeze({
  HUMAN: 'human',
  ELF: 'elf',
  DWARF: 'dwarf',
  ORC: 'orc',
  HALFLING: 'halfling',
  GNOME: 'gnome',
  DRAGONBORN: 'dragonborn',
  TIEFLING: 'tiefling',
});

export const Size = Object.freeze({
  SMALL: 'small',
  MEDIUM: 'medium',
});

export const SpeciesFeature = Object.freeze({
  ADRENALINE_RUSH: 'adrenaline-rush',
  RELENTLESS_ENDURANCE: 'relentless-endurance',
  BREATH_WEAPON: 'breath-weapon',
  LUCK: 'luck',
  BRAVE: 'brave',
  HALFLING_NIMBLENESS: 'halfling-nimbleness',
  NATURALLY_STEALTHY: 'naturally-stealthy',
  GNOMISH_CUNNING: 'gnomish-cunning',
});

const BASE_SPEED = 30;
const ALL_SKILLS = Object.freeze(Object.keys(SKILLS));
const ALL_ORIGIN_FEATS = Object.freeze(Object.values(OriginFeat));
const MENTAL_ABILITIES = Object.freeze([Ability.INTELLIGENCE, Ability.WISDOM, Ability.CHARISMA]);
const MEDIUM_ONLY = Object.freeze([Size.MEDIUM]);
const SMALL_ONLY = Object.freeze([Size.SMALL]);
const MEDIUM_OR_SMALL = Object.freeze([Size.MEDIUM, Size.SMALL]);

function species(definition) {
  return Object.freeze({
    speed: BASE_SPEED,
    darkvision: 0,
    sizes: MEDIUM_ONLY,
    lineages: {},
    lineageLabel: 'Linhagem',
    hitPointBonusPerLevel: 0,
    skillChoices: [],
    featChoices: [],
    spellAbilityChoices: [],
    utilitySpells: [],
    features: [],
    ...definition,
  });
}

export const SPECIES = Object.freeze({
  [Species.HUMAN]: species({ id: Species.HUMAN, name: 'Human', sizes: MEDIUM_OR_SMALL, skillChoices: ALL_SKILLS, featChoices: ALL_ORIGIN_FEATS }),
  [Species.ELF]: species({
    id: Species.ELF,
    name: 'Elf',
    darkvision: 60,
    skillChoices: [Skill.INSIGHT, Skill.PERCEPTION, Skill.SURVIVAL],
    lineages: ELF_LINEAGES,
  }),
  [Species.DWARF]: species({ id: Species.DWARF, name: 'Dwarf', darkvision: 120, hitPointBonusPerLevel: 1 }),
  [Species.ORC]: species({ id: Species.ORC, name: 'Orc', darkvision: 120, features: [SpeciesFeature.ADRENALINE_RUSH, SpeciesFeature.RELENTLESS_ENDURANCE] }),
  [Species.HALFLING]: species({
    id: Species.HALFLING,
    name: 'Halfling',
    sizes: SMALL_ONLY,
    features: [SpeciesFeature.BRAVE, SpeciesFeature.HALFLING_NIMBLENESS, SpeciesFeature.LUCK, SpeciesFeature.NATURALLY_STEALTHY],
  }),
  [Species.GNOME]: species({
    id: Species.GNOME,
    name: 'Gnome',
    darkvision: 60,
    sizes: SMALL_ONLY,
    lineages: GNOME_LINEAGES,
    lineageLabel: 'Linhagem gnômica',
    spellAbilityChoices: MENTAL_ABILITIES,
    features: [SpeciesFeature.GNOMISH_CUNNING],
  }),
  [Species.DRAGONBORN]: species({
    id: Species.DRAGONBORN,
    name: 'Dragonborn',
    darkvision: 60,
    lineages: DRACONIC_ANCESTRIES,
    lineageLabel: 'Ancestralidade dracônica',
    features: [SpeciesFeature.BREATH_WEAPON],
  }),
  [Species.TIEFLING]: species({
    id: Species.TIEFLING,
    name: 'Tiefling',
    darkvision: 60,
    sizes: MEDIUM_OR_SMALL,
    lineages: FIENDISH_LEGACIES,
    lineageLabel: 'Legado infernal',
    spellAbilityChoices: MENTAL_ABILITIES,
    utilitySpells: [UtilitySpell.THAUMATURGY],
  }),
});

function hasLineages(definition) {
  return Object.keys(definition.lineages).length > 0;
}

function lineageOf(definition, lineageId) {
  if (!hasLineages(definition)) return lineageId === null ? {} : null;
  return definition.lineages[lineageId] ?? null;
}

export function resolveSpeciesTraits(speciesId, lineageId) {
  const definition = SPECIES[speciesId];
  if (!definition) return null;
  const lineage = lineageOf(definition, lineageId);
  if (lineage === null) return null;
  return {
    speed: lineage.speed ?? definition.speed,
    darkvision: lineage.darkvision ?? definition.darkvision,
    resistances: lineage.resistances ?? [],
    cantrips: lineage.cantrips ?? [],
    utilitySpells: [...definition.utilitySpells, ...(lineage.utilitySpells ?? [])],
    breathDamage: definition.features.includes(SpeciesFeature.BREATH_WEAPON) ? lineage.damageType : null,
  };
}
