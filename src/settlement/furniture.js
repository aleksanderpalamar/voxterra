import { BlockType } from '../world/blockTypes.js';
import { BuildingKind } from './architectureStyles.js';
import { Side } from './buildingShape.js';
import { BedPart, Facing, FACING_STEP, bedBlock } from '../world/beds.js';

export const FURNITURE_BLOCKS = Object.freeze([BlockType.BED, BlockType.CHEST, BlockType.TABLE, BlockType.BENCH, BlockType.WORKBENCH]);

const { BED, CHEST, TABLE, BENCH, WORKBENCH, THATCH, BARREL, ALTAR, TROUGH } = BlockType;

const BACK_ROW = Object.freeze({
  [BuildingKind.HOUSE]: Object.freeze([BED, TABLE, CHEST, BED, BENCH, CHEST]),
  [BuildingKind.HALL]: Object.freeze([BED, BENCH, TABLE, TABLE, BENCH, CHEST, BED]),
  [BuildingKind.SHRINE]: Object.freeze([BENCH, ALTAR, BENCH]),
  [BuildingKind.WORKSHOP]: Object.freeze([WORKBENCH, CHEST, WORKBENCH, BARREL, WORKBENCH]),
  [BuildingKind.BARN]: Object.freeze([THATCH, BARREL, CHEST, BARREL, THATCH]),
  [BuildingKind.SHOP]: Object.freeze([CHEST, BARREL, CHEST]),
  [BuildingKind.SHED]: Object.freeze([WORKBENCH, BARREL, CHEST]),
  [BuildingKind.PEN]: Object.freeze([null, TROUGH, TROUGH, TROUGH]),
});

const SECOND_ROW = Object.freeze({
  [BuildingKind.SHOP]: Object.freeze([TABLE, null, TABLE]),
});

const STACK_HEIGHT = Object.freeze({ [THATCH]: 2 });

function rowAt({ width, depth, door }, inward) {
  const alongX = (lz) => Array.from({ length: width - 2 }, (_, index) => [index + 1, lz]);
  const alongZ = (lx) => Array.from({ length: depth - 2 }, (_, index) => [lx, index + 1]);
  if (door === Side.SOUTH) return alongX(1 + inward);
  if (door === Side.NORTH) return alongX(depth - 2 - inward);
  if (door === Side.EAST) return alongZ(1 + inward);
  return alongZ(width - 2 - inward);
}

const HEAD_TOWARD_WALL = Object.freeze({
  [Side.SOUTH]: Facing.NORTH,
  [Side.NORTH]: Facing.SOUTH,
  [Side.EAST]: Facing.WEST,
  [Side.WEST]: Facing.EAST,
});

function placed(lx, lz, block, ly = 0) {
  return Object.freeze({ lx, lz, block, ly });
}

function piecesAt(building, [lx, lz], block) {
  if (block === null) return [];
  if (block === BED) {
    const facing = HEAD_TOWARD_WALL[building.door];
    const step = FACING_STEP[facing];
    return [placed(lx, lz, bedBlock(BedPart.HEAD, facing)), placed(lx - step.x, lz - step.z, bedBlock(BedPart.FOOT, facing))];
  }
  return Array.from({ length: STACK_HEIGHT[block] ?? 1 }, (_, ly) => placed(lx, lz, block, ly));
}

function rowPieces(building, inward, blocks) {
  return rowAt(building, inward).slice(0, blocks.length).flatMap((cell, index) => piecesAt(building, cell, blocks[index]));
}

export function furnitureOf(building) {
  if (building.width < 3 || building.depth < 3) return [];
  return [...rowPieces(building, 0, BACK_ROW[building.kind] ?? []), ...rowPieces(building, 1, SECOND_ROW[building.kind] ?? [])];
}

export function isFurnished(building, lx, lz) {
  return furnitureOf(building).some((piece) => piece.lx === lx && piece.lz === lz);
}
