import * as THREE from 'three';
import { HAND_Y, JOINT_PIVOTS, Joint } from '../appearance/avatarSkeleton.js';
import { createPartMesh, disposePartMesh } from './avatarMeshes.js';
import { muzzleOf } from './muzzle.js';

const HELD_ITEM_OFFSET = Object.freeze([0, HAND_Y - 0.1, -0.2]);
const HELD_ITEM_TURN = Math.PI / 2;
const LYING_TILT = Math.PI / 2;
const STANDING_TILT = 0;

function createJoints(figure) {
  return new Map(Object.values(Joint).map((joint) => {
    const group = new THREE.Group();
    group.position.fromArray(JOINT_PIVOTS[joint]);
    figure.add(group);
    return [joint, group];
  }));
}

export class PlayerAvatar {
  constructor(scene) {
    this.body = new THREE.Group();
    this.body.visible = false;
    this.figure = new THREE.Group();
    this.joints = createJoints(this.figure);
    this.meshes = [];
    this.heldItem = null;
    this.body.add(this.figure);
    scene.add(this.body);
  }

  build(blueprint) {
    this.meshes.forEach(disposePartMesh);
    this.figure.scale.fromArray(blueprint.scale);
    this.meshes = blueprint.parts.map((part) => {
      const mesh = createPartMesh(part);
      this.joints.get(part.joint).add(mesh);
      return mesh;
    });
  }

  dispose() {
    this.meshes.forEach(disposePartMesh);
    this.meshes = [];
    this.body.removeFromParent();
  }

  setHeldItem(mesh) {
    this.heldItem?.removeFromParent();
    this.heldItem = mesh;
    if (mesh === null) return;
    mesh.position.fromArray(HELD_ITEM_OFFSET);
    mesh.rotation.set(0, HELD_ITEM_TURN, 0);
    this.joints.get(Joint.RIGHT_ARM).add(mesh);
  }

  muzzle() {
    return muzzleOf(this.meshes);
  }

  update(player, visible, pose) {
    this.body.visible = visible;
    if (!visible) return;
    const { x, y, z } = player.position;
    this.body.position.set(x, y, z);
    this.body.rotation.set(player.lying ? LYING_TILT : STANDING_TILT, player.yaw, 0, 'YXZ');
    this.joints.get(Joint.HEAD).rotation.set(player.pitch, 0, 0);
    this.joints.get(Joint.LEFT_LEG).rotation.set(pose.leftLeg, 0, 0);
    this.joints.get(Joint.RIGHT_LEG).rotation.set(pose.rightLeg, 0, 0);
    this.joints.get(Joint.LEFT_ARM).rotation.set(pose.leftArm, 0, 0);
    this.joints.get(Joint.RIGHT_ARM).rotation.set(pose.rightArm, 0, 0);
  }
}
