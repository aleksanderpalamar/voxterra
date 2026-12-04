import { personalSpace } from './regard.js';

export const LOOK_AHEAD = 1.2;
const CLEARANCE = 0.1;
const SIDESTEP_ANGLES = Object.freeze([Math.PI / 3, -Math.PI / 3]);

function overlapsVertically(a, b) {
  return a.position.y < b.position.y + b.body.height && b.position.y < a.position.y + a.body.height;
}

function blocks(mover, direction, other) {
  if (other === mover || !overlapsVertically(mover, other)) return false;
  const rx = other.position.x - mover.position.x;
  const rz = other.position.z - mover.position.z;
  const along = rx * direction.x + rz * direction.z;
  const reach = (mover.body.width + other.body.width) / 2;
  if (along <= 0 || along > LOOK_AHEAD + reach + personalSpace(mover, other)) return false;
  return Math.abs(rx * direction.z - rz * direction.x) < reach + CLEARANCE + personalSpace(mover, other);
}

function rotated({ x, z }, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: x * cos - z * sin, z: x * sin + z * cos };
}

function isFree(mover, direction, neighbours) {
  return !neighbours.some((other) => blocks(mover, direction, other));
}

export function avoidanceDirection(mover, direction, neighbours) {
  if (isFree(mover, direction, neighbours)) return direction;
  return SIDESTEP_ANGLES.map((angle) => rotated(direction, angle)).find((turned) => isFree(mover, turned, neighbours)) ?? null;
}
