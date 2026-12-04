import { doorstep } from './settlementPaths.js';
import { findGridPath, straighten } from './gridPath.js';

export const PATROL_MARGIN = 2;
export const PATROL_HUB_OFFSET = 4;
const SAMPLE_STEP = 0.5;
const BUILDING_MARGIN = 1;
const WELL_MARGIN = 1;
const SEARCH_MARGIN = 6;

export function patrolHub(well) {
  return Object.freeze({ x: well.minX + 1 + PATROL_HUB_OFFSET + 0.5, z: well.minZ + 1 + 0.5, y: null, building: null });
}

function patrolCorners({ minX, minZ, maxX, maxZ }) {
  return [[minX - PATROL_MARGIN, minZ - PATROL_MARGIN], [maxX + PATROL_MARGIN, minZ - PATROL_MARGIN],
    [maxX + PATROL_MARGIN, maxZ + PATROL_MARGIN], [minX - PATROL_MARGIN, maxZ + PATROL_MARGIN]];
}

function insideBuilding(buildings, x, z) {
  return buildings.some((b) => x >= b.minX - BUILDING_MARGIN && z >= b.minZ - BUILDING_MARGIN
    && x < b.minX + b.width + BUILDING_MARGIN && z < b.minZ + b.depth + BUILDING_MARGIN);
}

function reachToward(hub, [cornerX, cornerZ], buildings, isDry) {
  const target = { x: cornerX + 0.5, z: cornerZ + 0.5 };
  const samples = Math.ceil(Math.hypot(target.x - hub.x, target.z - hub.z) / SAMPLE_STEP);
  let reached = null;
  for (let i = 1; i <= samples; i += 1) {
    const x = Math.floor(hub.x + ((target.x - hub.x) * i) / samples);
    const z = Math.floor(hub.z + ((target.z - hub.z) * i) / samples);
    if (!isDry(x, z) || insideBuilding(buildings, x, z)) break;
    reached = { x, z };
  }
  return reached === null ? null : Object.freeze(reached);
}

export function patrolStops({ bounds, hub, buildings }, isDry) {
  if (!isDry(Math.floor(hub.x), Math.floor(hub.z))) return [];
  return patrolCorners(bounds)
    .map((corner) => reachToward(hub, corner, buildings, isDry))
    .filter((stop) => stop !== null);
}

function insideRect(rect, x, z, margin) {
  return x >= rect.minX - margin && z >= rect.minZ - margin && x < rect.minX + rect.width + margin && z < rect.minZ + rect.depth + margin;
}

export function patrolPostRoute({ hub, post, bounds, buildings, wellRect }, isDry) {
  if (post === null) return null;
  const isOpen = (x, z) => isDry(x, z) && !insideRect(wellRect, x, z, WELL_MARGIN) && !buildings.some((b) => insideRect(b, x, z, 0));
  const area = { minX: bounds.minX - SEARCH_MARGIN, minZ: bounds.minZ - SEARCH_MARGIN, maxX: bounds.maxX + SEARCH_MARGIN, maxZ: bounds.maxZ + SEARCH_MARGIN };
  const [stepX, stepZ] = doorstep(post);
  const cells = findGridPath({ x: Math.floor(hub.x), z: Math.floor(hub.z) }, { x: stepX, z: stepZ }, area, isOpen);
  if (cells === null) return null;
  return Object.freeze({ building: post, path: Object.freeze(straighten(cells, isOpen).slice(0, -1)) });
}
