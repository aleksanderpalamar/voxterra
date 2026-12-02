import { raycastVoxels } from '../interaction/voxelRaycast.js';

const FALLBACK_MUZZLE = 0.4;
const INTO_BLOCK = 0.05;

function along(point, direction, distance) {
  return { x: point.x + direction.x * distance, y: point.y + direction.y * distance, z: point.z + direction.z * distance };
}

function normalized({ x, y, z }) {
  const length = Math.hypot(x, y, z) || 1;
  return { x: x / length, y: y / length, z: z / length };
}

export function aimPoint(eye, look, maxDistance, isSolidAt) {
  const hit = raycastVoxels(eye, look, maxDistance, isSolidAt);
  return along(eye, look, hit === null ? maxDistance : hit.distance + INTO_BLOCK);
}

export function launchPath({ eye, look, muzzle, maxDistance, isSolidAt }) {
  if (muzzle === null) return { origin: along(eye, look, FALLBACK_MUZZLE), direction: look };
  const target = aimPoint(eye, look, maxDistance, isSolidAt);
  const direction = normalized({ x: target.x - muzzle.x, y: target.y - muzzle.y, z: target.z - muzzle.z });
  return { origin: { ...muzzle }, direction };
}
