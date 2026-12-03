import { BlockType } from '../world/blockTypes.js';
import { buildingBlockAt } from './buildingShape.js';
import { buildingContaining } from './buildingLookup.js';

export function signTextAt(plans, position) {
  const found = buildingContaining(plans, position.x, position.z);
  if (found === null) return null;
  const { building } = found;
  if (typeof building.style.signboard !== 'string') return null;
  const block = buildingBlockAt(building, position.x - building.minX, position.y - building.padY, position.z - building.minZ);
  return block === BlockType.SIGN ? building.style.signboard : null;
}
