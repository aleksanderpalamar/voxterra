import { ElfLineage, SPECIES, Species } from '../character/species.js';

function option(id, name, color) {
  return Object.freeze({ id, name, color });
}

function palette(skin, hair) {
  return Object.freeze({ skin: Object.freeze(skin), hair: Object.freeze(hair) });
}

const HUMAN = palette(
  [option('fair', 'Clara', 0xf1d3bc), option('light', 'Morena clara', 0xd9a882), option('tan', 'Morena', 0xb07a52), option('deep', 'Escura', 0x6e4630)],
  [option('black', 'Preto', 0x1f1a17), option('brown', 'Castanho', 0x5a3a22), option('blond', 'Loiro', 0xc9a25a), option('red', 'Ruivo', 0x8e3b1f)],
);

const HIGH_ELF = palette(
  [option('porcelain', 'Porcelana', 0xf3dcc8), option('golden', 'Dourada', 0xe0b893), option('bronze', 'Bronze', 0xc9a37f)],
  [option('silver', 'Prateado', 0xd8d8e0), option('gold', 'Dourado', 0xe0c070), option('raven', 'Negro', 0x1c1c24), option('copper', 'Acobreado', 0xa0522d)],
);

const WOOD_ELF = palette(
  [option('sand', 'Areia', 0xd2a57a), option('oak', 'Carvalho', 0xa87850), option('walnut', 'Nogueira', 0x7a5235)],
  [option('chestnut', 'Castanho', 0x4a2f1a), option('auburn', 'Ruivo escuro', 0x7a3418), option('honey', 'Mel', 0xb8915a), option('raven', 'Negro', 0x1c1c24)],
);

const DROW = palette(
  [option('slate', 'Ardósia', 0x4a4458), option('obsidian', 'Obsidiana', 0x3a3346), option('dusk', 'Crepúsculo', 0x5d5470)],
  [option('white', 'Branco', 0xeeeef2), option('silver', 'Prateado', 0xbfc0cc), option('lilac', 'Lilás', 0xb9a6d6), option('raven', 'Negro', 0x16141c)],
);

const DWARF = palette(
  [option('fair', 'Clara', 0xe8c3a3), option('ruddy', 'Rosada', 0xc99572), option('tan', 'Morena', 0x9c6b4a), option('deep', 'Escura', 0x6b4630)],
  [option('red', 'Ruivo', 0xa34a24), option('brown', 'Castanho', 0x4e301c), option('black', 'Preto', 0x1f1a17), option('grey', 'Grisalho', 0x9a9a9a)],
);

const ORC = palette(
  [option('green', 'Verde', 0x7f9a5a), option('moss', 'Musgo', 0x5f7a45), option('ash', 'Cinza', 0x8f8a7a), option('umber', 'Terra', 0x6b5a4e)],
  [option('black', 'Preto', 0x1a1a1a), option('brown', 'Castanho', 0x3a2a1e), option('grey', 'Grisalho', 0x7c7c7c), option('white', 'Branco', 0xd8d8d8)],
);

const PALETTES = Object.freeze({
  [Species.HUMAN]: HUMAN,
  [Species.DWARF]: DWARF,
  [Species.ORC]: ORC,
  [ElfLineage.DROW]: DROW,
  [ElfLineage.HIGH_ELF]: HIGH_ELF,
  [ElfLineage.WOOD_ELF]: WOOD_ELF,
});

function paletteKey(species, lineage) {
  const definition = SPECIES[species];
  if (!definition) return null;
  const hasLineages = Object.keys(definition.lineages).length > 0;
  if (!hasLineages) return lineage === null ? species : null;
  return definition.lineages[lineage] ? lineage : null;
}

export function paletteFor(species, lineage) {
  const key = paletteKey(species, lineage);
  return key === null ? null : PALETTES[key];
}

export function findOption(options, id) {
  return options.find((candidate) => candidate.id === id) ?? null;
}
