import { SITE_MARGIN } from '../society/regions.js';

export const FALLBACK_STEP = 3;
const MAX_HALF_SIZE = 5;
export const FALLBACK_REACH = SITE_MARGIN - MAX_HALF_SIZE;
const CLEARANCE = 1;

function byDistance([ax, az], [bx, bz]) {
  return (ax * ax + az * az) - (bx * bx + bz * bz) || ax - bx || az - bz;
}

export function fallbackOffsets(reach = FALLBACK_REACH, step = FALLBACK_STEP) {
  const offsets = [];
  for (let dx = -reach; dx <= reach; dx += step) {
    for (let dz = -reach; dz <= reach; dz += step) if (Math.hypot(dx, dz) <= reach && (dx !== 0 || dz !== 0)) offsets.push([dx, dz]);
  }
  return offsets.sort(byDistance);
}

function grown(rect, margin) {
  return { minX: rect.minX - margin, minZ: rect.minZ - margin, maxX: rect.minX + rect.width - 1 + margin, maxZ: rect.minZ + rect.depth - 1 + margin };
}

export function isLotFree(draft, occupied) {
  const lot = grown(draft, CLEARANCE);
  return occupied.every((rect) => {
    const other = grown(rect, 0);
    return lot.maxX < other.minX || other.maxX < lot.minX || lot.maxZ < other.minZ || other.maxZ < lot.minZ;
  });
}
