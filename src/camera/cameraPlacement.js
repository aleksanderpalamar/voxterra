import { raycastVoxels } from '../interaction/voxelRaycast.js';
import { lookDirection } from '../player/orientation.js';

export const CameraMode = Object.freeze({
  FIRST_PERSON: 'first-person',
  THIRD_PERSON_BACK: 'third-person-back',
  THIRD_PERSON_FRONT: 'third-person-front',
});

export const CAMERA_DISTANCE = 4;
const WALL_MARGIN = 0.3;

const NEXT_MODE = Object.freeze({
  [CameraMode.FIRST_PERSON]: CameraMode.THIRD_PERSON_BACK,
  [CameraMode.THIRD_PERSON_BACK]: CameraMode.THIRD_PERSON_FRONT,
  [CameraMode.THIRD_PERSON_FRONT]: CameraMode.FIRST_PERSON,
});

export function nextCameraMode(mode) {
  return NEXT_MODE[mode] ?? CameraMode.FIRST_PERSON;
}

function scaled(vector, factor) {
  return { x: vector.x * factor, y: vector.y * factor, z: vector.z * factor };
}

function clearDistance(eye, direction, isSolid) {
  const hit = raycastVoxels(eye, direction, CAMERA_DISTANCE, isSolid);
  if (hit === null) return CAMERA_DISTANCE;
  return Math.max(0, hit.distance - WALL_MARGIN);
}

function orbit(eye, direction, isSolid) {
  const offset = scaled(direction, clearDistance(eye, direction, isSolid));
  return { x: eye.x + offset.x, y: eye.y + offset.y, z: eye.z + offset.z };
}

export function placeCamera({ eye, yaw, pitch, mode, isSolid }) {
  if (mode === CameraMode.THIRD_PERSON_BACK) {
    const behind = scaled(lookDirection(yaw, pitch), -1);
    return { position: orbit(eye, behind, isSolid), yaw, pitch };
  }
  if (mode === CameraMode.THIRD_PERSON_FRONT) {
    const ahead = lookDirection(yaw, pitch);
    return { position: orbit(eye, ahead, isSolid), yaw: yaw + Math.PI, pitch: -pitch };
  }
  return { position: eye, yaw, pitch };
}
