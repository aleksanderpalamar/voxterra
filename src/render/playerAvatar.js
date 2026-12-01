import * as THREE from 'three';
import { CameraMode } from '../camera/cameraPlacement.js';
import { avatarBlueprint } from '../appearance/avatarBlueprint.js';
import { JOINT_PIVOTS, Joint } from '../appearance/avatarSkeleton.js';
import { disposeMaterials, materialsFor } from './avatarMaterials.js';

function createJoints(figure) {
  return new Map(Object.values(Joint).map((joint) => {
    const group = new THREE.Group();
    group.position.fromArray(JOINT_PIVOTS[joint]);
    figure.add(group);
    return [joint, group];
  }));
}

function createMesh(part) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...part.size), materialsFor(part));
  mesh.position.fromArray(part.position);
  mesh.rotation.fromArray(part.rotation);
  mesh.castShadow = true;
  return mesh;
}

function disposeMesh(mesh) {
  mesh.geometry.dispose();
  disposeMaterials(mesh.material);
}

export class PlayerAvatar {
  constructor(scene) {
    this.body = new THREE.Group();
    this.body.visible = false;
    this.figure = null;
    this.joints = new Map();
    this.meshes = [];
    scene.add(this.body);
  }

  dress(look) {
    this.undress();
    const blueprint = avatarBlueprint(look);
    this.figure = new THREE.Group();
    this.figure.scale.fromArray(blueprint.scale);
    this.joints = createJoints(this.figure);
    this.meshes = blueprint.parts.map((part) => {
      const mesh = createMesh(part);
      this.joints.get(part.joint).add(mesh);
      return mesh;
    });
    this.body.add(this.figure);
  }

  undress() {
    if (this.figure === null) return;
    this.meshes.forEach(disposeMesh);
    this.body.remove(this.figure);
    this.figure = null;
    this.meshes = [];
  }

  update(player, mode) {
    this.body.visible = mode !== CameraMode.FIRST_PERSON;
    if (!this.body.visible) return;
    const { x, y, z } = player.position;
    this.body.position.set(x, y, z);
    this.body.rotation.y = player.yaw;
    this.joints.get(Joint.HEAD)?.rotation.set(player.pitch, 0, 0);
  }
}
