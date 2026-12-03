import { BlockType } from './blockTypes.js';
import { Facing } from './beds.js';

export const WallProp = Object.freeze({
  SIGN: 'sign',
  LANTERN: 'lantern',
  WEAPON_RACK: 'weapon-rack',
});

const BLOCKS = Object.freeze({
  [WallProp.SIGN]: Object.freeze({
    [Facing.NORTH]: BlockType.SIGN_NORTH, [Facing.EAST]: BlockType.SIGN_EAST, [Facing.SOUTH]: BlockType.SIGN_SOUTH, [Facing.WEST]: BlockType.SIGN_WEST,
  }),
  [WallProp.LANTERN]: Object.freeze({
    [Facing.NORTH]: BlockType.LANTERN_NORTH, [Facing.EAST]: BlockType.LANTERN_EAST, [Facing.SOUTH]: BlockType.LANTERN_SOUTH, [Facing.WEST]: BlockType.LANTERN_WEST,
  }),
  [WallProp.WEAPON_RACK]: Object.freeze({
    [Facing.NORTH]: BlockType.WEAPON_RACK_NORTH, [Facing.EAST]: BlockType.WEAPON_RACK_EAST, [Facing.SOUTH]: BlockType.WEAPON_RACK_SOUTH, [Facing.WEST]: BlockType.WEAPON_RACK_WEST,
  }),
});

const PIECES = new Map(Object.entries(BLOCKS).flatMap(([prop, byFacing]) => (
  Object.entries(byFacing).map(([facing, block]) => [block, Object.freeze({ prop, facing })])
)));

export const WALL_PROP_BLOCKS = Object.freeze([...PIECES.keys()]);

export function wallPropBlock(prop, facing) {
  return BLOCKS[prop][facing];
}

export function wallPropOf(block) {
  return PIECES.get(block) ?? null;
}
