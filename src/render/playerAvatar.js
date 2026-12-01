import * as THREE from 'three';
import { CameraMode } from '../camera/cameraPlacement.js';

const EYES_COLOR = 0x2a2a35;
const LEG = Object.freeze({ width: 0.22, height: 0.68, depth: 0.22 });
const TORSO = Object.freeze({ width: 0.44, height: 0.67, depth: 0.24 });
const ARM = Object.freeze({ width: 0.2, height: 0.67, depth: 0.22 });
const HEAD_SIZE = 0.45;
const HAIR = Object.freeze({ width: 0.47, height: 0.12, depth: 0.47 });

function createMaterials() {
  return {
    skin: new THREE.MeshLambertMaterial(),
    hair: new THREE.MeshLambertMaterial(),
    primary: new THREE.MeshLambertMaterial(),
    secondary: new THREE.MeshLambertMaterial(),
    eyes: new THREE.MeshLambertMaterial({ color: EYES_COLOR }),
  };
}

function box(size, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size.width, size.height, size.depth), material);
  mesh.castShadow = true;
  return mesh;
}

function limb(size, material, x, topY) {
  const mesh = box(size, material);
  mesh.position.set(x, topY - size.height / 2, 0);
  return mesh;
}

function createHead(neckY, materials) {
  const head = new THREE.Group();
  head.position.y = neckY;
  const skull = box({ width: HEAD_SIZE, height: HEAD_SIZE, depth: HEAD_SIZE }, materials.skin);
  skull.position.y = HEAD_SIZE / 2;
  const hair = box(HAIR, materials.hair);
  hair.position.y = HEAD_SIZE - HAIR.height / 2 + 0.01;
  const eyes = box({ width: 0.3, height: 0.06, depth: 0.02 }, materials.eyes);
  eyes.position.set(0, HEAD_SIZE * 0.55, -HEAD_SIZE / 2 - 0.005);
  head.add(skull, hair, eyes);
  return head;
}

function createBody(materials) {
  const hipY = LEG.height;
  const neckY = hipY + TORSO.height;
  const torso = box(TORSO, materials.primary);
  torso.position.y = hipY + TORSO.height / 2;
  const armX = TORSO.width / 2 + ARM.width / 2;
  const legX = LEG.width / 2;
  const figure = new THREE.Group();
  const head = createHead(neckY, materials);
  figure.add(
    torso,
    head,
    limb(ARM, materials.primary, -armX, neckY),
    limb(ARM, materials.primary, armX, neckY),
    limb(LEG, materials.secondary, -legX, hipY),
    limb(LEG, materials.secondary, legX, hipY),
  );
  return { figure, head };
}

export class PlayerAvatar {
  constructor(scene) {
    this.materials = createMaterials();
    const { figure, head } = createBody(this.materials);
    this.figure = figure;
    this.head = head;
    this.body = new THREE.Group();
    this.body.add(figure);
    this.body.visible = false;
    scene.add(this.body);
  }

  dress(look) {
    this.materials.skin.color.setHex(look.skin);
    this.materials.hair.color.setHex(look.hair);
    this.materials.primary.color.setHex(look.outfit.primary);
    this.materials.secondary.color.setHex(look.outfit.secondary);
    this.figure.scale.set(look.build.width, look.build.height, look.build.width);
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
