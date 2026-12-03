import { BlockType } from '../world/blockTypes.js';

export const CAMP_RADIUS = 4;
export const BED_RADIUS = 2;

function offsetsWithin(radius) {
  const axis = Array.from({ length: radius * 2 + 1 }, (_, index) => index - radius);
  return Object.freeze(axis.flatMap((dy) => axis.flatMap((dz) => axis.map((dx) => [dx, dy, dz]))));
}

const CAMP_OFFSETS = offsetsWithin(CAMP_RADIUS);
const BED_OFFSETS = offsetsWithin(BED_RADIUS);

function isNear(getBlock, position, offsets, block) {
  const x = Math.floor(position.x);
  const y = Math.floor(position.y);
  const z = Math.floor(position.z);
  return offsets.some(([dx, dy, dz]) => getBlock(x + dx, y + dy, z + dz) === block);
}

export function isNearCampfire(getBlock, position) {
  return isNear(getBlock, position, CAMP_OFFSETS, BlockType.CAMPFIRE);
}

export function isNearBed(getBlock, position) {
  return isNear(getBlock, position, BED_OFFSETS, BlockType.BED);
}

export function hasPrivateBed(getBlock, isInsideSettlement, position) {
  if (isInsideSettlement(position)) return false;
  return isNearBed(getBlock, position);
}
