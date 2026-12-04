import { doorCell } from '../settlement/buildingShape.js';
import { doorstep } from '../settlement/settlementPaths.js';
import { detourAround, wellHazard } from './plazaSafety.js';

const HUB_OFFSET = 4;
const DIRECT_DISTANCE = 12;

function centerOf(x, z) {
  return { x: x + 0.5, z: z + 0.5 };
}

function doorPoints(building) {
  const door = doorCell(building);
  const [stepX, stepZ] = doorstep(building);
  return [centerOf(building.minX + door.lx, building.minZ + door.lz), centerOf(stepX, stepZ)];
}

export function buildingAt(plan, x, z) {
  const cellX = Math.floor(x);
  const cellZ = Math.floor(z);
  return plan.buildings.find((b) => cellX >= b.minX && cellZ >= b.minZ && cellX < b.minX + b.width && cellZ < b.minZ + b.depth) ?? null;
}

function aroundWell(plan, from, route) {
  const hazard = wellHazard(plan);
  let previous = from;
  return route.flatMap((point) => {
    const legs = [...detourAround(hazard, previous, point), point];
    previous = point;
    return legs;
  });
}

export function planRoute(plan, from, target) {
  return aroundWell(plan, from, directRoute(plan, from, target));
}

function leaving(building) {
  return building === null ? [] : doorPoints(building);
}

function arriving(target) {
  return target.building === null ? [target] : [...doorPoints(target.building).reverse(), target];
}

function postPath(plan, building) {
  return building !== null && building === plan.patrolPost?.building ? plan.patrolPost.path : null;
}

function towardHub(plan, origin) {
  return [...leaving(origin), ...[...(postPath(plan, origin) ?? [])].reverse()];
}

function fromHub(plan, target) {
  if (target.building === null) return [target];
  const arrival = arriving(target);
  return [...(postPath(plan, target.building) ?? [{ x: target.via.x, z: arrival[0].z }]), ...arrival];
}

function directRoute(plan, from, target) {
  const origin = buildingAt(plan, from.x, from.z);
  if (origin !== null && origin === target.building) return [target];
  if (target.via !== undefined) return [...towardHub(plan, origin), target.via, ...fromHub(plan, target)];
  if (origin === null && target.building === null && Math.hypot(target.x - from.x, target.z - from.z) < DIRECT_DISTANCE) return [target];
  const hubX = plan.well.minX + 1 + HUB_OFFSET + 0.5;
  const waypoints = leaving(origin);
  const start = waypoints.at(-1) ?? from;
  const arrival = arriving(target);
  const approach = arrival[0];
  return [...waypoints, { x: hubX, z: start.z }, { x: hubX, z: approach.z }, ...arrival];
}
