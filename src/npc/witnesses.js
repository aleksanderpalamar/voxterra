import { raycastVoxels } from '../interaction/voxelRaycast.js';
import { Presence } from './residentAgent.js';

export const WITNESS_RANGE = 12;
const FIELD_OF_VIEW_COS = Math.cos(Math.PI / 3);

function centerOf({ x, y, z }) {
  return { x: x + 0.5, y: y + 0.5, z: z + 0.5 };
}

function eyeOf(agent) {
  return { x: agent.position.x, y: agent.position.y + agent.body.eyeHeight, z: agent.position.z };
}

function isFacing(agent, eye, spot) {
  const dx = spot.x - eye.x;
  const dz = spot.z - eye.z;
  const length = Math.hypot(dx, dz);
  if (length === 0) return true;
  return (-Math.sin(agent.yaw) * dx - Math.cos(agent.yaw) * dz) / length >= FIELD_OF_VIEW_COS;
}

function hasClearView(eye, spot, cell, isOccluding) {
  const delta = { x: spot.x - eye.x, y: spot.y - eye.y, z: spot.z - eye.z };
  const distance = Math.hypot(delta.x, delta.y, delta.z);
  const direction = { x: delta.x / distance, y: delta.y / distance, z: delta.z / distance };
  const isTarget = (x, y, z) => !(x === cell.x && y === cell.y && z === cell.z) && isOccluding(x, y, z);
  return raycastVoxels(eye, direction, distance, isTarget) === null;
}

function sees(agent, cell, spot, isOccluding) {
  if (agent.presence === Presence.ASLEEP) return false;
  const eye = eyeOf(agent);
  if (Math.hypot(spot.x - eye.x, spot.y - eye.y, spot.z - eye.z) > WITNESS_RANGE) return false;
  return isFacing(agent, eye, spot) && hasClearView(eye, spot, cell, isOccluding);
}

export function witnessesOf(agents, cell, isOccluding) {
  const spot = centerOf(cell);
  return agents.filter((agent) => sees(agent, cell, spot, isOccluding));
}
