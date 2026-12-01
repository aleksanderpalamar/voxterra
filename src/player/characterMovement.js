import { Ability, abilityModifier } from '../character/abilities.js';
import { resolveSpeciesTraits } from '../character/species.js';
import { MAX_PHYSICS_STEP, MOVEMENT_SETTINGS } from './movement.js';

const REFERENCE_SPEED_FEET = 30;
const JUMP_HEIGHT_PER_MODIFIER = 0.05;
const SPEED_SEARCH_STEPS = 40;
export const MIN_JUMP_CLEARANCE = 1.02;

export function jumpHeight(settings) {
  return (settings.jumpSpeed * settings.jumpSpeed) / (2 * settings.gravity);
}

export function discreteJumpApex(speed, gravity, step) {
  let velocity = speed - gravity * step;
  let height = 0;
  while (velocity > 0) {
    height += velocity * step;
    velocity -= gravity * step;
  }
  return height;
}

function minimumJumpSpeed(gravity, step) {
  let low = 0;
  let high = Math.sqrt(2 * gravity * MIN_JUMP_CLEARANCE) + gravity * step;
  for (let i = 0; i < SPEED_SEARCH_STEPS; i += 1) {
    const middle = (low + high) / 2;
    if (discreteJumpApex(middle, gravity, step) >= MIN_JUMP_CLEARANCE) high = middle;
    else low = middle;
  }
  return high;
}

export function movementSettingsFor(character, base = MOVEMENT_SETTINGS) {
  const { speed } = resolveSpeciesTraits(character.species, character.lineage);
  const strength = abilityModifier(character.abilityScores[Ability.STRENGTH]);
  const height = jumpHeight(base) * (1 + strength * JUMP_HEIGHT_PER_MODIFIER);
  const jumpSpeed = Math.max(Math.sqrt(2 * base.gravity * height), minimumJumpSpeed(base.gravity, MAX_PHYSICS_STEP));
  return Object.freeze({
    ...base,
    walkSpeed: base.walkSpeed * (speed / REFERENCE_SPEED_FEET),
    jumpSpeed,
  });
}
