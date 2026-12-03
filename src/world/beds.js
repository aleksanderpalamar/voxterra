import { BlockType } from './blockTypes.js';

export const Facing = Object.freeze({
  NORTH: 'north',
  EAST: 'east',
  SOUTH: 'south',
  WEST: 'west',
});

export const BedPart = Object.freeze({
  FOOT: 'foot',
  HEAD: 'head',
});

export const FACING_STEP = Object.freeze({
  [Facing.NORTH]: Object.freeze({ x: 0, z: -1 }),
  [Facing.EAST]: Object.freeze({ x: 1, z: 0 }),
  [Facing.SOUTH]: Object.freeze({ x: 0, z: 1 }),
  [Facing.WEST]: Object.freeze({ x: -1, z: 0 }),
});

const BED_BLOCKS = Object.freeze({
  [BedPart.FOOT]: Object.freeze({
    [Facing.NORTH]: BlockType.BED, [Facing.EAST]: BlockType.BED_FOOT_EAST, [Facing.SOUTH]: BlockType.BED_FOOT_SOUTH, [Facing.WEST]: BlockType.BED_FOOT_WEST,
  }),
  [BedPart.HEAD]: Object.freeze({
    [Facing.NORTH]: BlockType.BED_HEAD_NORTH, [Facing.EAST]: BlockType.BED_HEAD_EAST, [Facing.SOUTH]: BlockType.BED_HEAD_SOUTH, [Facing.WEST]: BlockType.BED_HEAD_WEST,
  }),
});

const BED_PARTS = new Map(Object.entries(BED_BLOCKS).flatMap(([part, byFacing]) => (
  Object.entries(byFacing).map(([facing, block]) => [block, Object.freeze({ part, facing })])
)));

export const BED_PART_BLOCKS = Object.freeze([...BED_PARTS.keys()]);

export function bedBlock(part, facing) {
  return BED_BLOCKS[part][facing];
}

export function bedPartOf(block) {
  return BED_PARTS.get(block) ?? null;
}

export function isBedBlock(block) {
  return BED_PARTS.has(block);
}

export function bedPartner(block, position) {
  const piece = bedPartOf(block);
  if (piece === null) return null;
  const step = FACING_STEP[piece.facing];
  const sign = piece.part === BedPart.FOOT ? 1 : -1;
  const other = piece.part === BedPart.FOOT ? BedPart.HEAD : BedPart.FOOT;
  return {
    position: { x: position.x + step.x * sign, y: position.y, z: position.z + step.z * sign },
    block: bedBlock(other, piece.facing),
  };
}

export function facingOfLook(direction) {
  if (Math.abs(direction.x) > Math.abs(direction.z)) return direction.x > 0 ? Facing.EAST : Facing.WEST;
  return direction.z > 0 ? Facing.SOUTH : Facing.NORTH;
}

export function bedAnchor(block, position) {
  const piece = bedPartOf(block);
  if (piece === null) return null;
  if (piece.part === BedPart.FOOT) return { x: position.x, y: position.y, z: position.z };
  return bedPartner(block, position).position;
}
