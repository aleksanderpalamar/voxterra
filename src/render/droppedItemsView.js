import * as THREE from 'three';
import { DROP_SETTINGS } from '../inventory/droppedItems.js';

const SPRITE_SIZE = 0.45;
const BOB_HEIGHT = 0.06;
const BOB_SPEED = 2.5;
const SHADOW_RADIUS = 0.2;
const SHADOW_OPACITY = 0.35;
const SHADOW_LIFT = 0.01;
const SHADOW_SHRINK = 2.5;

function createShadow() {
  const material = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: SHADOW_OPACITY,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(SHADOW_RADIUS, 16), material);
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

export class DroppedItemsView {
  constructor({ scene, createIcon }) {
    this.scene = scene;
    this.createIcon = createIcon;
    this.visuals = new Map();
    this.materials = new Map();
    this.time = 0;
  }

  materialFor(item) {
    if (!this.materials.has(item)) {
      const texture = new THREE.CanvasTexture(this.createIcon(item));
      texture.magFilter = THREE.NearestFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
      this.materials.set(item, new THREE.SpriteMaterial({ map: texture, transparent: true }));
    }
    return this.materials.get(item);
  }

  update(dt, entries) {
    this.time += dt;
    const ids = new Set(entries.map(({ id }) => id));
    [...this.visuals.keys()].filter((id) => !ids.has(id)).forEach((id) => {
      const { sprite, shadow } = this.visuals.get(id);
      this.scene.remove(sprite, shadow);
      this.visuals.delete(id);
    });
    entries.forEach((entry) => this.place(this.visuals.get(entry.id) ?? this.createVisual(entry), entry));
  }

  place({ sprite, shadow }, entry) {
    const { x, y, z } = entry.position;
    const bob = Math.sin(this.time * BOB_SPEED + entry.id) * BOB_HEIGHT;
    sprite.position.set(x, y + SPRITE_SIZE / 2 + bob, z);
    shadow.position.set(x, y - DROP_SETTINGS.hover + SHADOW_LIFT, z);
    const scale = 1 - bob * SHADOW_SHRINK;
    shadow.scale.set(scale, scale, 1);
    shadow.visible = entry.velocityY === 0;
  }

  createVisual(entry) {
    const sprite = new THREE.Sprite(this.materialFor(entry.item));
    sprite.scale.set(SPRITE_SIZE, SPRITE_SIZE, 1);
    const visual = { sprite, shadow: createShadow() };
    this.scene.add(sprite, visual.shadow);
    this.visuals.set(entry.id, visual);
    return visual;
  }
}
