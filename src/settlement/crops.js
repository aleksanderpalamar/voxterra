import { BlockType } from '../world/blockTypes.js';
import { BuildingKind } from './architectureStyles.js';
import { Side, doorCell } from './buildingShape.js';

function isAisle(building, lx, lz) {
  const gate = doorCell(building);
  const northSouth = building.door === Side.NORTH || building.door === Side.SOUTH;
  return northSouth ? lx === gate.lx : lz === gate.lz;
}

export function cropsOf(building) {
  if (building.kind !== BuildingKind.FIELD) return [];
  const crops = [];
  for (let lz = 1; lz < building.depth - 1; lz += 1) {
    for (let lx = 1; lx < building.width - 1; lx += 1) {
      if (!isAisle(building, lx, lz)) crops.push({ lx, lz, block: BlockType.WHEAT });
    }
  }
  return crops;
}
