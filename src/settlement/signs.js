import { BlockType } from '../world/blockTypes.js';
import { buildingBlockAt } from './buildingShape.js';

function contains(building, x, z) {
  return x >= building.minX && z >= building.minZ && x < building.minX + building.width && z < building.minZ + building.depth;
}

function textOf(building, { x, y, z }) {
  if (typeof building.style.signboard !== 'string') return null;
  const block = buildingBlockAt(building, x - building.minX, y - building.padY, z - building.minZ);
  return block === BlockType.SIGN ? building.style.signboard : null;
}

export function signTextAt(plans, position) {
  const building = plans.flatMap((plan) => plan.buildings).find((candidate) => contains(candidate, position.x, position.z));
  if (building === undefined) return null;
  return textOf(building, position);
}
