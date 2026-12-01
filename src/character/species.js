import { OriginFeat } from './feats.js';
import { SKILLS, Skill } from './skills.js';

export const Species = Object.freeze({
  HUMAN: 'human',
  ELF: 'elf',
  DWARF: 'dwarf',
  ORC: 'orc',
});

export const ElfLineage = Object.freeze({
  DROW: 'drow',
  HIGH_ELF: 'high-elf',
  WOOD_ELF: 'wood-elf',
});

export const SpeciesFeature = Object.freeze({
  ADRENALINE_RUSH: 'adrenaline-rush',
  RELENTLESS_ENDURANCE: 'relentless-endurance',
});

const BASE_SPEED = 30;
const ALL_SKILLS = Object.freeze(Object.keys(SKILLS));
const ALL_ORIGIN_FEATS = Object.freeze(Object.values(OriginFeat));

function species(definition) {
  return Object.freeze({
    speed: BASE_SPEED,
    darkvision: 0,
    lineages: {},
    hitPointBonusPerLevel: 0,
    skillChoices: [],
    featChoices: [],
    features: [],
    ...definition,
  });
}

export const SPECIES = Object.freeze({
  [Species.HUMAN]: species({
    id: Species.HUMAN,
    name: 'Human',
    skillChoices: ALL_SKILLS,
    featChoices: ALL_ORIGIN_FEATS,
  }),
  [Species.ELF]: species({
    id: Species.ELF,
    name: 'Elf',
    darkvision: 60,
    skillChoices: [Skill.INSIGHT, Skill.PERCEPTION, Skill.SURVIVAL],
    lineages: {
      [ElfLineage.DROW]: { id: ElfLineage.DROW, name: 'Drow', darkvision: 120 },
      [ElfLineage.HIGH_ELF]: { id: ElfLineage.HIGH_ELF, name: 'High Elf' },
      [ElfLineage.WOOD_ELF]: { id: ElfLineage.WOOD_ELF, name: 'Wood Elf', speed: 35 },
    },
  }),
  [Species.DWARF]: species({ id: Species.DWARF, name: 'Dwarf', darkvision: 120, hitPointBonusPerLevel: 1 }),
  [Species.ORC]: species({ id: Species.ORC, name: 'Orc', darkvision: 120, features: [SpeciesFeature.ADRENALINE_RUSH, SpeciesFeature.RELENTLESS_ENDURANCE] }),
});

function hasLineages(definition) {
  return Object.keys(definition.lineages).length > 0;
}

export function resolveSpeciesTraits(speciesId, lineageId) {
  const definition = SPECIES[speciesId];
  if (!definition) return null;
  if (!hasLineages(definition)) {
    return lineageId === null ? { speed: definition.speed, darkvision: definition.darkvision } : null;
  }
  const lineage = definition.lineages[lineageId];
  if (!lineage) return null;
  return {
    speed: lineage.speed ?? definition.speed,
    darkvision: lineage.darkvision ?? definition.darkvision,
  };
}
