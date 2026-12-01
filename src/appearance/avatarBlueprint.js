import { accessoryParts } from './avatarAccessories.js';
import { bodyParts } from './avatarSkeleton.js';

export function avatarBlueprint(look) {
  return Object.freeze({
    scale: Object.freeze([look.build.width, look.build.height, look.build.width]),
    parts: Object.freeze([...bodyParts(look), ...accessoryParts(look)]),
  });
}
