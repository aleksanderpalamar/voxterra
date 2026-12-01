import * as THREE from 'three';

const SPRITE_SIZE = 0.45;
const BOB_HEIGHT = 0.06;
const BOB_SPEED = 2.5;

export class DroppedItemsView {
  constructor({ scene, createIcon }) {
    this.scene = scene;
    this.createIcon = createIcon;
    this.sprites = new Map();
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
    [...this.sprites.keys()].filter((id) => !ids.has(id)).forEach((id) => {
      this.scene.remove(this.sprites.get(id));
      this.sprites.delete(id);
    });
    entries.forEach((entry) => {
      const sprite = this.sprites.get(entry.id) ?? this.createSprite(entry);
      const bob = Math.sin(this.time * BOB_SPEED + entry.id) * BOB_HEIGHT;
      sprite.position.set(entry.position.x, entry.position.y + SPRITE_SIZE / 2 + bob, entry.position.z);
    });
  }

  createSprite(entry) {
    const sprite = new THREE.Sprite(this.materialFor(entry.item));
    sprite.scale.set(SPRITE_SIZE, SPRITE_SIZE, 1);
    this.scene.add(sprite);
    this.sprites.set(entry.id, sprite);
    return sprite;
  }
}
