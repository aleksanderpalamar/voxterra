import { BlockType } from '../world/blockTypes.js';

export const CAMP_RADIUS = 4;

const AXIS = Array.from({ length: CAMP_RADIUS * 2 + 1 }, (_, index) => index - CAMP_RADIUS);
const CAMP_OFFSETS = Object.freeze(AXIS.flatMap((dy) => AXIS.flatMap((dz) => AXIS.map((dx) => [dx, dy, dz]))));

export function isNearCampfire(getBlock, position) {
  const x = Math.floor(position.x);
  const y = Math.floor(position.y);
  const z = Math.floor(position.z);
  return CAMP_OFFSETS.some(([dx, dy, dz]) => getBlock(x + dx, y + dy, z + dz) === BlockType.CAMPFIRE);
}
