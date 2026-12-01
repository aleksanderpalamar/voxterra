import * as THREE from 'three';
import { CameraMode } from '../camera/cameraPlacement.js';

const Color = Object.freeze({
  SKIN: 0xc8a07a,
  EYES: 0x2a2a35,
  TUNIC: 0x4a6fa5,
  TROUSERS: 0x3b3f52,
  BOOTS: 0x4a3426,
});

const LEG = Object.freeze({ width: 0.22, height: 0.68, depth: 0.22 });
const TORSO = Object.freeze({ width: 0.44, height: 0.67, depth: 0.24 });
const ARM = Object.freeze({ width: 0.2, height: 0.67, depth: 0.22 });
const HEAD_SIZE = 0.45;

function box(size, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size.width, size.height, size.depth),
    new THREE.MeshLambertMaterial({ color }),
  );
  mesh.castShadow = true;
  return mesh;
}

function limb(size, color, x, topY) {
  const mesh = box(size, color);
  mesh.position.set(x, topY - size.height / 2, 0);
  return mesh;
}

function createHead(neckY) {
  const head = new THREE.Group();
  head.position.y = neckY;
  const skull = box({ width: HEAD_SIZE, height: HEAD_SIZE, depth: HEAD_SIZE }, Color.SKIN);
  skull.position.y = HEAD_SIZE / 2;
  const eyes = box({ width: 0.3, height: 0.06, depth: 0.02 }, Color.EYES);
  eyes.position.set(0, HEAD_SIZE * 0.55, -HEAD_SIZE / 2 - 0.005);
  head.add(skull, eyes);
  return head;
}

function createBody() {
  const hipY = LEG.height;
  const neckY = hipY + TORSO.height;
  const torso = box(TORSO, Color.TUNIC);
  torso.position.y = hipY + TORSO.height / 2;
  const armX = TORSO.width / 2 + ARM.width / 2;
  const legX = LEG.width / 2;
  const body = new THREE.Group();
  const head = createHead(neckY);
  body.add(
    torso,
    head,
    limb(ARM, Color.TUNIC, -armX, neckY),
    limb(ARM, Color.TUNIC, armX, neckY),
    limb(LEG, Color.TROUSERS, -legX, hipY),
    limb(LEG, Color.TROUSERS, legX, hipY),
  );
  return { body, head };
}

export class PlayerAvatar {
  constructor(scene) {
    const { body, head } = createBody();
    this.body = body;
    this.head = head;
    this.body.visible = false;
    scene.add(this.body);
  }

  update(player, mode) {
    this.body.visible = mode !== CameraMode.FIRST_PERSON;
    if (!this.body.visible) return;
    const { x, y, z } = player.position;
    this.body.position.set(x, y, z);
    this.body.rotation.y = player.yaw;
    this.head.rotation.x = player.pitch;
  }
}
