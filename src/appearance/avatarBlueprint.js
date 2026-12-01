import { accessoryParts } from './avatarAccessories.js';
import { Joint, bodyParts } from './avatarSkeleton.js';
import { NO_EQUIPMENT } from './weaponGear.js';

export function avatarBlueprint(look, equipment = NO_EQUIPMENT) {
  return Object.freeze({
    scale: Object.freeze([look.build.width, look.build.height, look.build.width]),
    parts: Object.freeze([...bodyParts(look), ...accessoryParts(look, equipment)]),
  });
}

export function rightHandParts(blueprint) {
  return blueprint.parts.filter(({ joint }) => joint === Joint.RIGHT_ARM);
}
