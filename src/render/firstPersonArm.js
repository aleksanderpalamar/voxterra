import * as THREE from 'three';
import { HAND_Y } from '../appearance/avatarSkeleton.js';
import { createPartMesh, disposePartMesh } from './avatarMeshes.js';
import { muzzleOf } from './muzzle.js';

const ARM_ID = 'right-arm';
const ARM_PITCH = 1.7;
const SHOULDER = Object.freeze({ position: [0.4, -0.5, -0.12], rotation: [ARM_PITCH, -0.15, 0.1] });
const WRIST_POSITION = Object.freeze([0, HAND_Y, 0]);
const DEFAULT_WRIST_TILT = 0.35;
const WRIST_TILTS = Object.freeze({ 'staff-pole': -0.6 });
const HELD_ITEM = Object.freeze({ position: [0, 0.02, -0.2], rotation: [0, Math.PI / 2 + 0.5, 0] });
const BOB_DROP = 0.05;
const BOB_SWAY = 0.03;

function wristOffset(part) {
  const [x, y, z] = part.position;
  return [x, y - HAND_Y, z];
}

function wristTilt(parts) {
  const held = parts.find(({ id }) => WRIST_TILTS[id] !== undefined);
  return held === undefined ? DEFAULT_WRIST_TILT : WRIST_TILTS[held.id];
}

export class FirstPersonArm {
  constructor(overlayRig) {
    this.shoulder = new THREE.Group();
    this.shoulder.visible = false;
    this.wrist = new THREE.Group();
    this.wrist.position.fromArray(WRIST_POSITION);
    this.shoulder.add(this.wrist);
    this.meshes = [];
    this.heldItem = null;
    overlayRig.add(this.shoulder);
  }

  build(parts) {
    this.meshes.forEach(disposePartMesh);
    this.wrist.rotation.set(wristTilt(parts) - ARM_PITCH, 0, 0);
    this.meshes = parts.map((part) => {
      const mesh = createPartMesh(part);
      mesh.castShadow = false;
      if (part.id === ARM_ID) {
        this.shoulder.add(mesh);
        return mesh;
      }
      mesh.position.fromArray(wristOffset(part));
      this.wrist.add(mesh);
      return mesh;
    });
  }

  setHeldItem(mesh) {
    this.heldItem?.removeFromParent();
    this.heldItem = mesh;
    if (mesh === null) return;
    mesh.castShadow = false;
    mesh.position.fromArray(HELD_ITEM.position);
    mesh.rotation.fromArray(HELD_ITEM.rotation);
    this.wrist.add(mesh);
  }

  muzzle() {
    return muzzleOf(this.meshes);
  }

  update(visible, pose, swing) {
    this.shoulder.visible = visible;
    if (!visible) return;
    const [x, y, z] = SHOULDER.position;
    this.shoulder.position.set(x + Math.sin(pose.bob * Math.PI) * BOB_SWAY, y - pose.bob * BOB_DROP, z + swing.viewPush);
    const [pitch, yaw, roll] = SHOULDER.rotation;
    this.shoulder.rotation.set(pitch + swing.viewPitch, yaw + swing.viewYaw, roll);
  }
}
