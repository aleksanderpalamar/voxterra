import { DraconicAncestry, ElfLineage, FiendishLegacy, GnomeLineage, SPECIES, Species } from '../character/species.js';

function option(id, name, color) {
  return Object.freeze({ id, name, color });
}

const HAIR_LABEL = 'Cabelo';
const CREST_LABEL = 'Crista';

function palette(skin, hair, hairLabel = HAIR_LABEL) {
  return Object.freeze({ skin: Object.freeze(skin), hair: Object.freeze(hair), hairLabel });
}

function shade(color, factor) {
  const channel = (offset) => Math.min(255, Math.round(((color >> offset) & 0xff) * factor));
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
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

const HALFLING = palette(
  [option('fair', 'Clara', 0xf0cfb2), option('rosy', 'Rosada', 0xdcaa88), option('tan', 'Morena', 0xb07a52), option('deep', 'Escura', 0x74492f)],
  [option('chestnut', 'Castanho', 0x5a3820), option('sandy', 'Areia', 0xb88d55), option('black', 'Preto', 0x231c17), option('auburn', 'Ruivo', 0x8a3d1c)],
);

const GNOME = palette(
  [option('fair', 'Clara', 0xf2d4bc), option('ruddy', 'Rosada', 0xdba585), option('tan', 'Morena', 0xb0805a), option('deep', 'Escura', 0x7a5038)],
  [option('white', 'Branco', 0xeeeee8), option('flame', 'Ruivo vivo', 0xc8501e), option('blond', 'Loiro', 0xdcbf6a), option('brown', 'Castanho', 0x5a3a22)],
);

const TIEFLING = palette(
  [option('crimson', 'Carmesim', 0xa8383a), option('violet', 'Violeta', 0x6f4a8c), option('azure', 'Azulada', 0x4f6aa0), option('ashen', 'Cinzenta', 0x8a7f86), option('tan', 'Morena', 0xb07a52)],
  [option('black', 'Preto', 0x16121a), option('wine', 'Vinho', 0x5a1a2a), option('indigo', 'Índigo', 0x2a2a5a), option('white', 'Branco', 0xe8e4ea)],
);

const SCALE_COLORS = Object.freeze({
  [DraconicAncestry.BLACK]: 0x34343c,
  [DraconicAncestry.BLUE]: 0x3a6fd0,
  [DraconicAncestry.BRASS]: 0xc9a250,
  [DraconicAncestry.BRONZE]: 0xa4703a,
  [DraconicAncestry.COPPER]: 0xb86a3c,
  [DraconicAncestry.GOLD]: 0xe0b840,
  [DraconicAncestry.GREEN]: 0x3f8f4a,
  [DraconicAncestry.RED]: 0xb83228,
  [DraconicAncestry.SILVER]: 0xc8ccd4,
  [DraconicAncestry.WHITE]: 0xe4eaee,
});

function dragonbornPalette(scale) {
  return palette(
    [option('scales', 'Escamas', scale), option('deep-scales', 'Escamas escuras', shade(scale, 0.72)), option('bright-scales', 'Escamas claras', shade(scale, 1.2))],
    [option('dark-crest', 'Escura', shade(scale, 0.5)), option('bone-crest', 'Marfim', 0xe8dcc0), option('onyx-crest', 'Ônix', 0x1f1f24)],
    CREST_LABEL,
  );
}

const DRAGONBORN_PALETTES = Object.fromEntries(Object.entries(SCALE_COLORS).map(([id, scale]) => [id, dragonbornPalette(scale)]));

const PALETTES = Object.freeze({
  ...DRAGONBORN_PALETTES,
  [Species.HALFLING]: HALFLING,
  [GnomeLineage.FOREST]: GNOME,
  [GnomeLineage.ROCK]: GNOME,
  [FiendishLegacy.ABYSSAL]: TIEFLING,
  [FiendishLegacy.CHTHONIC]: TIEFLING,
  [FiendishLegacy.INFERNAL]: TIEFLING,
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
