import { BlockType } from './blockTypes.js';
import { Facing } from './beds.js';
import { WallProp } from './wallProps.js';

const UNIT = 1 / 16;
const WOOD = BlockType.OAK_WOOD;
const STEEL = BlockType.STONE;

function part(from, to, look = null) {
  return { min: from.map((value) => value * UNIT), max: to.map((value) => value * UNIT), look };
}

function weapon(x) {
  return [part([x, 3, 2], [x + 1, 12, 3], STEEL), part([x - 1, 12, 2], [x + 2, 13, 3], WOOD), part([x, 13, 2], [x + 1, 15, 3], WOOD)];
}

const FACING_SOUTH_SHAPES = Object.freeze({
  [WallProp.SIGN]: [part([1, 3, 0], [15, 12, 2])],
  [WallProp.LANTERN]: [
    part([6, 11, 0], [10, 15, 1], WOOD),
    part([7, 13, 1], [9, 14, 8], WOOD),
    part([7, 11, 6], [9, 13, 8], WOOD),
    part([5, 10, 4], [11, 11, 10], WOOD),
    part([5, 3, 4], [11, 10, 10]),
    part([5, 2, 4], [11, 3, 10], WOOD),
  ],
  [WallProp.WEAPON_RACK]: [
    part([1, 1, 0], [3, 15, 2], BlockType.PLANKS),
    part([13, 1, 0], [15, 15, 2], BlockType.PLANKS),
    part([3, 2, 0], [13, 4, 2], BlockType.PLANKS),
    part([3, 11, 0], [13, 13, 2], BlockType.PLANKS),
    ...weapon(5),
    ...weapon(8),
    ...weapon(11),
  ],
});

const TURNS = Object.freeze({
  [Facing.SOUTH]: ([x, z]) => [x, z],
  [Facing.NORTH]: ([x, z]) => [1 - x, 1 - z],
  [Facing.EAST]: ([x, z]) => [z, 1 - x],
  [Facing.WEST]: ([x, z]) => [1 - z, x],
});

export function turnPoint(facing, point) {
  return TURNS[facing](point);
}

function turned({ min, max, look }, facing) {
  const [ax, az] = turnPoint(facing, [min[0], min[2]]);
  const [bx, bz] = turnPoint(facing, [max[0], max[2]]);
  return Object.freeze({
    min: [Math.min(ax, bx), min[1], Math.min(az, bz)],
    max: [Math.max(ax, bx), max[1], Math.max(az, bz)],
    look,
  });
}

export function wallPropShape(prop, facing) {
  return Object.freeze(FACING_SOUTH_SHAPES[prop].map((box) => turned(box, facing)));
}
