import * as THREE from 'three';
import { averageLinearColor } from '../../lighting/albedo.js';

const tints = new WeakMap();
const bounds = new THREE.Box3();
const inverse = new THREE.Matrix4();

function affineRows(matrix) {
  const e = matrix.elements;
  return [0, 1, 2].flatMap((row) => [e[row], e[row + 4], e[row + 8], e[row + 12]]);
}

function glows(material) {
  const { emissive, emissiveIntensity } = material;
  return emissive !== undefined && emissiveIntensity > 0 && emissive.r + emissive.g + emissive.b > 0;
}

function tintOf(mesh) {
  const cached = tints.get(mesh);
  if (cached !== undefined) return cached;
  const materials = [mesh.material].flat();
  const pixels = materials.flatMap((material) => (material.map ? [...material.map.image.data] : []));
  const tint = Object.freeze({ albedo: averageLinearColor(pixels), glow: materials.some(glows) ? 1 : 0 });
  tints.set(mesh, tint);
  return tint;
}

function partOf(mesh) {
  const { width, height, depth } = mesh.geometry.parameters;
  return {
    inverse: affineRows(inverse.copy(mesh.matrixWorld).invert()),
    half: [width / 2, height / 2, depth / 2],
    ...tintOf(mesh),
  };
}

export function figureSnapshot(avatar) {
  if (avatar.meshes.length === 0) return null;
  avatar.body.updateWorldMatrix(true, true);
  bounds.setFromObject(avatar.body);
  return {
    anchor: avatar.body.position,
    min: bounds.min.toArray(),
    max: bounds.max.toArray(),
    parts: avatar.meshes.map(partOf),
  };
}
