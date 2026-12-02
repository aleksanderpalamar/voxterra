import * as THREE from 'three';
import { disposeMaterials, materialsFor } from './avatarMaterials.js';

export function createPartMesh(part) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...part.size), materialsFor(part));
  mesh.position.fromArray(part.position);
  mesh.rotation.fromArray(part.rotation);
  mesh.name = part.id;
  mesh.castShadow = true;
  return mesh;
}

export function disposePartMesh(mesh) {
  mesh.removeFromParent();
  mesh.geometry.dispose();
  disposeMaterials(mesh.material);
}
