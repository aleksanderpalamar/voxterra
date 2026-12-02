import { physiqueOf } from '../character/physique.js';
import { Species } from '../character/species.js';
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

const SPECIES_FEATURES = Object.freeze({
  [Species.HUMAN]: Object.freeze([]),
  [Species.ELF]: Object.freeze([Feature.POINTED_EARS]),
  [Species.DWARF]: Object.freeze([Feature.BEARD]),
  [Species.ORC]: Object.freeze([Feature.TUSKS]),
  [Species.HALFLING]: Object.freeze([]),
  [Species.GNOME]: Object.freeze([Feature.POINTED_EARS, Feature.BIG_NOSE]),
  [Species.DRAGONBORN]: Object.freeze([Feature.SNOUT, Feature.HORNS]),
  [Species.TIEFLING]: Object.freeze([Feature.CURVED_HORNS, Feature.TAIL]),
});

export function buildOf(species, size) {
  return physiqueOf(species, size).scale;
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

export function lookOf(person, { outfit, headwear, gear }) {
  const palette = paletteFor(person.species, person.lineage);
  return Object.freeze({
    build: buildOf(person.species, person.size),
    features: SPECIES_FEATURES[person.species],
    skin: findOption(palette.skin, person.appearance.skinTone).color,
    hair: findOption(palette.hair, person.appearance.hairColor).color,
    outfit,
    headwear,
    gear,
  });
}

export function appearanceOf(character) {
  const { outfit, headwear } = CLASS_OUTFITS[character.characterClass];
  return lookOf(character, { outfit, headwear, gear: SUBCLASS_GEAR[character.subclass] ?? [] });
}
