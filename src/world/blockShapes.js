import { BlockType } from './blockTypes.js';
import { BedPart, Facing, bedPartOf } from './beds.js';
import { wallPropOf } from './wallProps.js';
import { wallPropShape } from './wallPropShapes.js';

const UNIT = 1 / 16;

function box(from, to, look = null) {
  return Object.freeze({ min: from.map((value) => value * UNIT), max: to.map((value) => value * UNIT), look });
}

function legsAt(corners, height, size) {
  return corners.map(([x, z]) => box([x, 0, z], [x + size, height, z + size], BlockType.PLANKS));
}

const OPPOSITE = Object.freeze({
  [Facing.NORTH]: Facing.SOUTH, [Facing.SOUTH]: Facing.NORTH, [Facing.EAST]: Facing.WEST, [Facing.WEST]: Facing.EAST,
});

const BED_LEG_CORNERS = Object.freeze({
  [Facing.NORTH]: [[0, 0], [13, 0]],
  [Facing.SOUTH]: [[0, 13], [13, 13]],
  [Facing.EAST]: [[13, 0], [13, 13]],
  [Facing.WEST]: [[0, 0], [0, 13]],
});

function bedShape({ part, facing }) {
  const outward = part === BedPart.HEAD ? facing : OPPOSITE[facing];
  return Object.freeze([box([0, 3, 0], [16, 9, 16]), ...legsAt(BED_LEG_CORNERS[outward], 3, 3)]);
}

const CORNERS = Object.freeze([[1, 1], [13, 1], [1, 13], [13, 13]]);

const FIXED_SHAPES = Object.freeze({
  [BlockType.CHEST]: Object.freeze([box([1, 0, 1], [15, 14, 15])]),
  [BlockType.TABLE]: Object.freeze([box([0, 13, 0], [16, 16, 16]), ...legsAt(CORNERS, 13, 2)]),
  [BlockType.BENCH]: Object.freeze([box([0, 7, 2], [16, 10, 14]), ...legsAt([[1, 3], [13, 3], [1, 11], [13, 11]], 7, 2)]),
  [BlockType.TORCH]: Object.freeze([box([7, 0, 7], [9, 10, 9])]),
  [BlockType.BARREL]: Object.freeze([box([2, 0, 2], [14, 14, 14])]),
  [BlockType.ALTAR]: Object.freeze([box([1, 0, 1], [15, 12, 15])]),
  [BlockType.TROUGH]: Object.freeze([box([1, 0, 1], [15, 6, 15])]),
  [BlockType.STICKS]: Object.freeze([box([2, 0, 7], [14, 1, 8], BlockType.OAK_WOOD), box([5, 1, 3], [6, 2, 13], BlockType.OAK_WOOD), box([9, 0, 10], [13, 1, 11], BlockType.SPRUCE_WOOD)]),
  [BlockType.LOOSE_STONE]: Object.freeze([box([3, 0, 4], [9, 3, 9], BlockType.COBBLESTONE), box([8, 0, 8], [12, 2, 12], BlockType.STONE)]),
});

const ORIENTED_SHAPES = new Map();

function orientedShape(block) {
  const prop = wallPropOf(block);
  if (prop !== null) return wallPropShape(prop.prop, prop.facing);
  const piece = bedPartOf(block);
  return piece === null ? null : bedShape(piece);
}

export function shapeOf(block) {
  const fixed = FIXED_SHAPES[block];
  if (fixed !== undefined) return fixed;
  if (!ORIENTED_SHAPES.has(block)) ORIENTED_SHAPES.set(block, orientedShape(block));
  return ORIENTED_SHAPES.get(block);
}

export function hasShape(block) {
  return shapeOf(block) !== null;
}

const FULL_BOUNDS = Object.freeze({ min: Object.freeze([0, 0, 0]), max: Object.freeze([1, 1, 1]) });

export function shapeBounds(shape) {
  if (shape === null) return FULL_BOUNDS;
  const axes = [0, 1, 2];
  return Object.freeze({
    min: axes.map((axis) => Math.min(...shape.map((part) => part.min[axis]))),
    max: axes.map((axis) => Math.max(...shape.map((part) => part.max[axis]))),
  });
}
