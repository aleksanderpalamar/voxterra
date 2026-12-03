import { BlockType } from '../world/blockTypes.js';
import { isBedBlock } from '../world/beds.js';

export const CAMP_RADIUS = 4;
export const BED_RADIUS = 2;

function offsetsWithin(radius) {
  const axis = Array.from({ length: radius * 2 + 1 }, (_, index) => index - radius);
  return Object.freeze(axis.flatMap((dy) => axis.flatMap((dz) => axis.map((dx) => [dx, dy, dz]))));
}

const CAMP_OFFSETS = offsetsWithin(CAMP_RADIUS);
const BED_OFFSETS = offsetsWithin(BED_RADIUS);

function isNear(getBlock, position, offsets, matches) {
  const x = Math.floor(position.x);
  const y = Math.floor(position.y);
  const z = Math.floor(position.z);
  return offsets.some(([dx, dy, dz]) => matches(getBlock(x + dx, y + dy, z + dz)));
}

export function isNearCampfire(getBlock, position) {
  return isNear(getBlock, position, CAMP_OFFSETS, (block) => block === BlockType.CAMPFIRE);
}

export function bedsNear(getBlock, position) {
  const x = Math.floor(position.x);
  const y = Math.floor(position.y);
  const z = Math.floor(position.z);
  return BED_OFFSETS
    .map(([dx, dy, dz]) => ({ x: x + dx, y: y + dy, z: z + dz }))
    .filter((cell) => isBedBlock(getBlock(cell.x, cell.y, cell.z)));
}
