import * as THREE from 'three';
import { FLASH_SECONDS, FlashShape } from '../magic/areaFlashes.js';

const PEAK_OPACITY = 0.45;
const UP = new THREE.Vector3(0, 1, 0);

function material(color) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity: PEAK_OPACITY, depthWrite: false, side: THREE.DoubleSide });
}

function sphereMesh({ origin, size, color }) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), material(color));
  mesh.position.set(origin.x, origin.y, origin.z);
  return mesh;
}

function cubeMesh({ origin, direction, size, color }) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), material(color));
  const length = Math.hypot(direction.x, direction.z) || 1;
  mesh.position.set(origin.x + (direction.x / length) * (size / 2), origin.y, origin.z + (direction.z / length) * (size / 2));
  mesh.rotation.y = Math.atan2(direction.x, direction.z);
  return mesh;
}

function coneMesh({ origin, direction, size, color }) {
  const geometry = new THREE.ConeGeometry(size / 2, size, 16, 1, true);
  geometry.translate(0, -size / 2, 0);
  const mesh = new THREE.Mesh(geometry, material(color));
  mesh.position.set(origin.x, origin.y, origin.z);
  mesh.quaternion.setFromUnitVectors(UP, new THREE.Vector3(-direction.x, -direction.y, -direction.z).normalize());
  return mesh;
}

const BUILDERS = Object.freeze({
  [FlashShape.SPHERE]: sphereMesh,
  [FlashShape.CUBE]: cubeMesh,
  [FlashShape.CONE]: coneMesh,
});

export class AreaFlashesView {
  constructor(scene) {
    this.scene = scene;
    this.meshes = new Map();
  }

  update(list) {
    const alive = new Set(list.map(({ id }) => id));
    for (const [id, mesh] of this.meshes) {
      if (alive.has(id)) continue;
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
      this.meshes.delete(id);
    }
    list.forEach((flash) => this.show(flash));
  }

  show(flash) {
    if (!this.meshes.has(flash.id)) {
      const mesh = BUILDERS[flash.shape](flash);
      this.scene.add(mesh);
      this.meshes.set(flash.id, mesh);
    }
    this.meshes.get(flash.id).material.opacity = PEAK_OPACITY * (1 - flash.age / FLASH_SECONDS);
  }
}
