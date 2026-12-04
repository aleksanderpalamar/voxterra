import { CULTURES } from './cultures.js';

export const Kinship = Object.freeze({
  KIN: 'kin',
  FAMILIAR: 'familiar',
  UNCOMMON: 'uncommon',
});

const COMMON_WEIGHT = 1;

export const KINSHIP_MARKUP = Object.freeze({
  [Kinship.KIN]: 0.95,
  [Kinship.FAMILIAR]: 1,
  [Kinship.UNCOMMON]: 1.05,
});

export function kinshipOf({ species, culture }, otherSpecies) {
  if (otherSpecies === species) return Kinship.KIN;
  return CULTURES[culture].species[otherSpecies] > COMMON_WEIGHT ? Kinship.FAMILIAR : Kinship.UNCOMMON;
}
