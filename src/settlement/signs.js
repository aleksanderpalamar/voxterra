import { WallProp } from '../world/wallProps.js';
import { buildingProps } from './buildingProps.js';

const SIGN_REACH = 1;

function isNear(building, { x, z }) {
  return x >= building.minX - SIGN_REACH && z >= building.minZ - SIGN_REACH
    && x < building.minX + building.width + SIGN_REACH && z < building.minZ + building.depth + SIGN_REACH;
}

function hangsAt(building, { x, y, z }) {
  return buildingProps(building).some((prop) => prop.prop === WallProp.SIGN && prop.x === x && prop.y === y && prop.z === z);
}

export function signTextAt(plans, position) {
  const building = plans.flatMap((plan) => plan.buildings)
    .find((candidate) => typeof candidate.style.signboard === 'string' && isNear(candidate, position) && hangsAt(candidate, position));
  return building === undefined ? null : building.style.signboard;
}
