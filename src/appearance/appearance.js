import { Size, Species } from '../character/species.js';
import { CLASS_OUTFITS, Gear, Headwear, SUBCLASS_GEAR } from './classOutfits.js';
import { findOption, paletteFor } from './palettes.js';

export { Gear, Headwear };

export const Feature = Object.freeze({
  POINTED_EARS: 'pointed-ears',
  TUSKS: 'tusks',
  BEARD: 'beard',
  BIG_NOSE: 'big-nose',
  SNOUT: 'snout',
  HORNS: 'horns',
  CURVED_HORNS: 'curved-horns',
  TAIL: 'tail',
});

function look(height, width, features) {
  return Object.freeze({ build: Object.freeze({ height, width }), features: Object.freeze(features) });
}

const SPECIES_LOOKS = Object.freeze({
  [Species.HUMAN]: look(1, 1, []),
  [Species.ELF]: look(1.03, 0.92, [Feature.POINTED_EARS]),
  [Species.DWARF]: look(0.84, 1.15, [Feature.BEARD]),
  [Species.ORC]: look(1.04, 1.1, [Feature.TUSKS]),
  [Species.HALFLING]: look(0.6, 0.92, []),
  [Species.GNOME]: look(0.62, 0.9, [Feature.POINTED_EARS, Feature.BIG_NOSE]),
  [Species.DRAGONBORN]: look(1.07, 1.12, [Feature.SNOUT, Feature.HORNS]),
  [Species.TIEFLING]: look(1, 0.98, [Feature.CURVED_HORNS, Feature.TAIL]),
});

const SMALL_FRAME = Object.freeze({ height: 0.65, width: 0.9 });

export function buildOf(species, size) {
  const { build } = SPECIES_LOOKS[species];
  if (size !== Size.SMALL || build.height < SMALL_FRAME.height + 0.1) return build;
  return Object.freeze({ height: build.height * SMALL_FRAME.height, width: build.width * SMALL_FRAME.width });
}

export function defaultAppearance(species, lineage) {
  const palette = paletteFor(species, lineage);
  if (palette === null) return null;
  return { skinTone: palette.skin[0].id, hairColor: palette.hair[0].id };
}

export function appearanceProblem({ species, lineage, appearance }) {
  const palette = paletteFor(species, lineage);
  if (palette === null) return 'Escolha a espécie antes da aparência.';
  if (typeof appearance !== 'object' || appearance === null) return 'Escolha a aparência do personagem.';
  if (findOption(palette.skin, appearance.skinTone) === null) return 'Tom de pele inválido para esta espécie.';
  if (findOption(palette.hair, appearance.hairColor) === null) return 'Cor de cabelo inválida para esta espécie.';
  return null;
}

export function appearanceOf(character) {
  const palette = paletteFor(character.species, character.lineage);
  const { features } = SPECIES_LOOKS[character.species];
  const build = buildOf(character.species, character.size);
  const { outfit, headwear } = CLASS_OUTFITS[character.characterClass];
  return Object.freeze({
    build,
    features,
    skin: findOption(palette.skin, character.appearance.skinTone).color,
    hair: findOption(palette.hair, character.appearance.hairColor).color,
    outfit,
    headwear,
    gear: SUBCLASS_GEAR[character.subclass] ?? [],
  });
}
