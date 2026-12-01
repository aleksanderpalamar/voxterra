import { Ability, abilityModifier } from '../character/abilities.js';
import { resolveSpeciesTraits } from '../character/species.js';
import { MOVEMENT_SETTINGS } from './movement.js';

const REFERENCE_SPEED_FEET = 30;
const JUMP_HEIGHT_PER_MODIFIER = 0.05;
export const MIN_JUMP_HEIGHT = 1.15;

export function jumpHeight(settings) {
  return (settings.jumpSpeed * settings.jumpSpeed) / (2 * settings.gravity);
}

function jumpSpeedFor(height, gravity) {
  return Math.sqrt(2 * gravity * height);
}

export function movementSettingsFor(character, base = MOVEMENT_SETTINGS) {
  const { speed } = resolveSpeciesTraits(character.species, character.lineage);
  const strength = abilityModifier(character.abilityScores[Ability.STRENGTH]);
  const height = Math.max(jumpHeight(base) * (1 + strength * JUMP_HEIGHT_PER_MODIFIER), MIN_JUMP_HEIGHT);
  return Object.freeze({
    ...base,
    walkSpeed: base.walkSpeed * (speed / REFERENCE_SPEED_FEET),
    jumpSpeed: jumpSpeedFor(height, base.gravity),
  });
}
