import * as THREE from 'three';
import { MUZZLE_PARTS } from '../appearance/avatarGear.js';

const point = new THREE.Vector3();

export function muzzleOf(meshes) {
  const tip = meshes.find(({ name, parent }) => parent !== null && MUZZLE_PARTS.includes(name));
  if (tip === undefined) return null;
  tip.getWorldPosition(point);
  return { x: point.x, y: point.y, z: point.z };
}
