import { Species } from '../character/species.js';
import { CLASS_OUTFITS, Gear, Headwear, SUBCLASS_GEAR } from './classOutfits.js';
import { findOption, paletteFor } from './palettes.js';

export { Gear, Headwear };

export const Feature = Object.freeze({
  POINTED_EARS: 'pointed-ears',
  TUSKS: 'tusks',
  BEARD: 'beard',
});

const SPECIES_LOOKS = Object.freeze({
  [Species.HUMAN]: Object.freeze({ build: Object.freeze({ height: 1, width: 1 }), features: Object.freeze([]) }),
  [Species.ELF]: Object.freeze({ build: Object.freeze({ height: 1.03, width: 0.92 }), features: Object.freeze([Feature.POINTED_EARS]) }),
  [Species.DWARF]: Object.freeze({ build: Object.freeze({ height: 0.84, width: 1.15 }), features: Object.freeze([Feature.BEARD]) }),
  [Species.ORC]: Object.freeze({ build: Object.freeze({ height: 1.04, width: 1.1 }), features: Object.freeze([Feature.TUSKS]) }),
});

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
  const { build, features } = SPECIES_LOOKS[character.species];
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
