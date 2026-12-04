import { CULTURES } from './cultures.js';

export const Kinship = Object.freeze({
  KIN: 'kin',
  FAMILIAR: 'familiar',
  STRANGER: 'stranger',
});

const COMMON_WEIGHT = 1;

export const KINSHIP_STANDING = Object.freeze({
  [Kinship.KIN]: 10,
  [Kinship.FAMILIAR]: 0,
  [Kinship.STRANGER]: -10,
});

export const KINSHIP_MARKUP = Object.freeze({
  [Kinship.KIN]: 0.95,
  [Kinship.FAMILIAR]: 1,
  [Kinship.STRANGER]: 1.05,
});

export const KINSHIP_SPACE = Object.freeze({
  [Kinship.KIN]: 0.05,
  [Kinship.FAMILIAR]: 0.15,
  [Kinship.STRANGER]: 0.6,
});

export function kinshipOf({ species, culture }, otherSpecies) {
  if (otherSpecies === species) return Kinship.KIN;
  return CULTURES[culture].species[otherSpecies] > COMMON_WEIGHT ? Kinship.FAMILIAR : Kinship.STRANGER;
}
