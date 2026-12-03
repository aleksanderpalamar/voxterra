import { BlockType } from '../world/blockTypes.js';
import { buildingContaining } from './buildingLookup.js';
import { furnitureOf } from './furniture.js';

function isFurnitureChest(building, { x, y, z }) {
  const floorY = building.padY + building.style.raise + 1;
  return furnitureOf(building).some(({ lx, lz, ly, block }) => block === BlockType.CHEST
    && building.minX + lx === x && building.minZ + lz === z && floorY + ly === y);
}

export function residentChestSettlement(plans, position) {
  const found = buildingContaining(plans, position.x, position.z);
  if (found === null || !isFurnitureChest(found.building, position)) return null;
  return found.plan.settlementId;
}
