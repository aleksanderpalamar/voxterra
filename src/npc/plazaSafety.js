const WELL_SIZE = 3;
const HAZARD_MARGIN = 1;
const CORNER_CLEARANCE = 0.6;
const RIM_HEIGHT = 1;

export function wellHazard({ well }) {
  return { minX: well.minX - HAZARD_MARGIN, minZ: well.minZ - HAZARD_MARGIN, maxX: well.minX + WELL_SIZE + HAZARD_MARGIN, maxZ: well.minZ + WELL_SIZE + HAZARD_MARGIN };
}

function inside(rect, x, z) {
  return x >= rect.minX && x < rect.maxX && z >= rect.minZ && z < rect.maxZ;
}

export function isInWellHazard(plan, x, z) {
  return inside(wellHazard(plan), x, z);
}

export function isFallenIntoWell({ well }, position) {
  const opening = { minX: well.minX, minZ: well.minZ, maxX: well.minX + WELL_SIZE, maxZ: well.minZ + WELL_SIZE };
  return inside(opening, position.x, position.z) && position.y < well.padY + RIM_HEIGHT;
}

function clip(range, origin, delta, min, max) {
  if (Math.abs(delta) < 1e-9) return origin >= min && origin <= max ? range : null;
  const first = (min - origin) / delta;
  const second = (max - origin) / delta;
  const near = Math.max(range[0], Math.min(first, second));
  const far = Math.min(range[1], Math.max(first, second));
  return near <= far ? [near, far] : null;
}

export function crossesHazard(rect, from, to) {
  const alongX = clip([0, 1], from.x, to.x - from.x, rect.minX, rect.maxX);
  return alongX !== null && clip(alongX, from.z, to.z - from.z, rect.minZ, rect.maxZ) !== null;
}

function cornersOf(rect) {
  const low = (value) => value - CORNER_CLEARANCE;
  const high = (value) => value + CORNER_CLEARANCE;
  return [
    { x: low(rect.minX), z: low(rect.minZ) },
    { x: high(rect.maxX), z: low(rect.minZ) },
    { x: high(rect.maxX), z: high(rect.maxZ) },
    { x: low(rect.minX), z: high(rect.maxZ) },
  ];
}

function length(points) {
  return points.slice(1).reduce((sum, point, index) => sum + Math.hypot(point.x - points[index].x, point.z - points[index].z), 0);
}

function isClear(rect, points) {
  return points.slice(1).every((point, index) => !crossesHazard(rect, points[index], point));
}

export function detourAround(rect, from, to) {
  if (!crossesHazard(rect, from, to)) return [];
  const corners = cornersOf(rect);
  const singles = corners.map((corner) => [corner]);
  const pairs = corners.map((corner, index) => [corner, corners[(index + 1) % 4]]);
  const reversed = pairs.map(([a, b]) => [b, a]);
  const options = [...singles, ...pairs, ...reversed].filter((detour) => isClear(rect, [from, ...detour, to]));
  options.sort((a, b) => length([from, ...a, to]) - length([from, ...b, to]));
  return options[0] ?? [];
}

export function safeExit(plan, position) {
  const corners = cornersOf(wellHazard(plan));
  return corners.reduce((best, corner) => (
    Math.hypot(corner.x - position.x, corner.z - position.z) < Math.hypot(best.x - position.x, best.z - position.z) ? corner : best
  ));
}
