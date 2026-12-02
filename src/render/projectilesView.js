import * as THREE from 'three';

const ARROW_SHAFT = Object.freeze({ size: [0.03, 0.03, 0.7], color: 0x7a5232 });
const ARROW_TIP = Object.freeze({ size: [0.06, 0.06, 0.1], color: 0xc7ccd4, offset: 0.38 });
const ARROW_FLETCHING = Object.freeze({ size: [0.08, 0.01, 0.12], color: 0xe8e0d0, offset: -0.3 });
const MOTE_SIZE = 0.22;

function box([width, height, depth], color) {
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshLambertMaterial({ color }));
}

function createArrow() {
  const arrow = new THREE.Group();
  const tip = box(ARROW_TIP.size, ARROW_TIP.color);
  tip.position.z = ARROW_TIP.offset;
  const fletching = box(ARROW_FLETCHING.size, ARROW_FLETCHING.color);
  fletching.position.z = ARROW_FLETCHING.offset;
  arrow.add(box(ARROW_SHAFT.size, ARROW_SHAFT.color), tip, fletching);
  return arrow;
}

function createMote(color) {
  return new THREE.Mesh(new THREE.BoxGeometry(MOTE_SIZE, MOTE_SIZE, MOTE_SIZE), new THREE.MeshBasicMaterial({ color }));
}

export class ProjectilesView {
  constructor(scene) {
    this.scene = scene;
    this.visuals = new Map();
    this.aim = new THREE.Vector3();
  }

  createVisual(payload) {
    return payload.color === undefined ? createArrow() : createMote(payload.color);
  }

  update(list) {
    const alive = new Set(list.map(({ id }) => id));
    for (const [id, visual] of this.visuals) {
      if (alive.has(id)) continue;
      visual.removeFromParent();
      this.visuals.delete(id);
    }
    list.forEach((projectile) => this.place(projectile));
  }

  place({ id, position, velocity, payload }) {
    if (!this.visuals.has(id)) {
      const visual = this.createVisual(payload);
      this.scene.add(visual);
      this.visuals.set(id, visual);
    }
    const visual = this.visuals.get(id);
    visual.position.set(position.x, position.y, position.z);
    this.aim.set(position.x + velocity.x, position.y + velocity.y, position.z + velocity.z);
    visual.lookAt(this.aim);
  }
}
