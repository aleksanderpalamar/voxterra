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

const BASE_SPEED = 30;

export const SPECIES = Object.freeze({
  [Species.HUMAN]: { id: Species.HUMAN, name: 'Human', speed: BASE_SPEED, darkvision: 0, lineages: {} },
  [Species.ELF]: {
    id: Species.ELF,
    name: 'Elf',
    speed: BASE_SPEED,
    darkvision: 60,
    lineages: {
      [ElfLineage.DROW]: { id: ElfLineage.DROW, name: 'Drow', darkvision: 120 },
      [ElfLineage.HIGH_ELF]: { id: ElfLineage.HIGH_ELF, name: 'High Elf' },
      [ElfLineage.WOOD_ELF]: { id: ElfLineage.WOOD_ELF, name: 'Wood Elf', speed: 35 },
    },
  },
  [Species.DWARF]: { id: Species.DWARF, name: 'Dwarf', speed: BASE_SPEED, darkvision: 120, lineages: {} },
  [Species.ORC]: { id: Species.ORC, name: 'Orc', speed: BASE_SPEED, darkvision: 120, lineages: {} },
});

function hasLineages(species) {
  return Object.keys(species.lineages).length > 0;
}

export function resolveSpeciesTraits(speciesId, lineageId) {
  const species = SPECIES[speciesId];
  if (!species) return null;
  if (!hasLineages(species)) {
    return lineageId === null ? { speed: species.speed, darkvision: species.darkvision } : null;
  }
  const lineage = species.lineages[lineageId];
  if (!lineage) return null;
  return {
    speed: lineage.speed ?? species.speed,
    darkvision: lineage.darkvision ?? species.darkvision,
  };
}
