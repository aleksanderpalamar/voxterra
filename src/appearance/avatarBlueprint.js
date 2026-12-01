import { accessoryParts } from './avatarAccessories.js';
import { GearStance } from './avatarGear.js';
import { Joint, bodyParts } from './avatarSkeleton.js';

export { GearStance };

const RIGHT_ARM_ID = 'right-arm';

export function avatarBlueprint(look, stance = GearStance.IN_HAND) {
  return Object.freeze({
    scale: Object.freeze([look.build.width, look.build.height, look.build.width]),
    parts: Object.freeze([...bodyParts(look), ...accessoryParts(look, stance)]),
  });
}

export function rightHandParts(blueprint) {
  return blueprint.parts.filter(({ joint }) => joint === Joint.RIGHT_ARM);
}

export function holdsGearInRightHand(blueprint) {
  return rightHandParts(blueprint).some(({ id }) => id !== RIGHT_ARM_ID);
}
