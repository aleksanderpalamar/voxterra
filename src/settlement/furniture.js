import { BlockType } from '../world/blockTypes.js';
import { BuildingKind } from './architectureStyles.js';
import { Side } from './buildingShape.js';
import { BedPart, Facing, FACING_STEP, bedBlock } from '../world/beds.js';

export const FURNITURE_BLOCKS = Object.freeze([BlockType.BED, BlockType.CHEST, BlockType.TABLE, BlockType.BENCH, BlockType.WORKBENCH]);

const { BED, CHEST, TABLE, BENCH, WORKBENCH, THATCH } = BlockType;

const FURNISHINGS = Object.freeze({
  [BuildingKind.HOUSE]: Object.freeze([BED, TABLE, CHEST, BED, BENCH, CHEST]),
  [BuildingKind.HALL]: Object.freeze([BED, BENCH, TABLE, TABLE, BENCH, CHEST, BED]),
  [BuildingKind.SHRINE]: Object.freeze([BENCH, TABLE, BENCH]),
  [BuildingKind.WORKSHOP]: Object.freeze([WORKBENCH, CHEST, WORKBENCH, TABLE, WORKBENCH]),
  [BuildingKind.BARN]: Object.freeze([THATCH, THATCH, CHEST, THATCH, THATCH]),
  [BuildingKind.SHOP]: Object.freeze([CHEST, TABLE, CHEST]),
  [BuildingKind.SHED]: Object.freeze([WORKBENCH, CHEST, BENCH]),
  [BuildingKind.PEN]: Object.freeze([]),
  [BuildingKind.GUARD_POST]: Object.freeze([]),
  [BuildingKind.FIELD]: Object.freeze([]),
});

function backRow({ width, depth, door }) {
  const alongX = (lz) => Array.from({ length: width - 2 }, (_, index) => [index + 1, lz]);
  const alongZ = (lx) => Array.from({ length: depth - 2 }, (_, index) => [lx, index + 1]);
  if (door === Side.SOUTH) return alongX(1);
  if (door === Side.NORTH) return alongX(depth - 2);
  if (door === Side.EAST) return alongZ(1);
  return alongZ(width - 2);
}

const HEAD_TOWARD_WALL = Object.freeze({
  [Side.SOUTH]: Facing.NORTH,
  [Side.NORTH]: Facing.SOUTH,
  [Side.EAST]: Facing.WEST,
  [Side.WEST]: Facing.EAST,
});

function placed(lx, lz, block) {
  return Object.freeze({ lx, lz, block });
}

function piecesAt(building, [lx, lz], block) {
  if (block !== BED) return [placed(lx, lz, block)];
  const facing = HEAD_TOWARD_WALL[building.door];
  const step = FACING_STEP[facing];
  return [placed(lx, lz, bedBlock(BedPart.HEAD, facing)), placed(lx - step.x, lz - step.z, bedBlock(BedPart.FOOT, facing))];
}

export function furnitureOf(building) {
  const pieces = FURNISHINGS[building.kind] ?? [];
  if (building.width < 3 || building.depth < 3) return [];
  return backRow(building)
    .slice(0, pieces.length)
    .flatMap((cell, index) => piecesAt(building, cell, pieces[index]));
}

export function isFurnished(building, lx, lz) {
  return furnitureOf(building).some((piece) => piece.lx === lx && piece.lz === lz);
}
