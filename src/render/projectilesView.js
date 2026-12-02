import * as THREE from 'three';

const ARROW_SHAFT = Object.freeze({ size: [0.03, 0.03, 0.7], color: 0x7a5232, offset: 0 });
const ARROW_TIP = Object.freeze({ size: [0.06, 0.06, 0.1], color: 0xc7ccd4, offset: 0.38 });
const ARROW_FLETCHING = Object.freeze({ size: [0.08, 0.01, 0.12], color: 0xe8e0d0, offset: -0.3 });
const ARROW_PARTS = Object.freeze([ARROW_SHAFT, ARROW_TIP, ARROW_FLETCHING]);
const MOTE_SIZE = 0.22;
const MOTE_SCALES = Object.freeze({ 'fire-bolt': 1.7, 'produce-flame': 1.4, 'starry-wisp': 1.2, 'poison-spray': 1.3 });
const SPIN_PER_BLOCK = 2.5;

function sharedArrowParts() {
  return ARROW_PARTS.map(({ size, color, offset }) => ({
    geometry: new THREE.BoxGeometry(...size),
    material: new THREE.MeshLambertMaterial({ color }),
    offset,
  }));
}

export class ProjectilesView {
  constructor(scene) {
    this.scene = scene;
    this.visuals = new Map();
    this.aim = new THREE.Vector3();
    this.arrowParts = sharedArrowParts();
    this.moteGeometry = new THREE.BoxGeometry(MOTE_SIZE, MOTE_SIZE, MOTE_SIZE);
    this.moteMaterials = new Map();
  }

  createArrow() {
    const arrow = new THREE.Group();
    this.arrowParts.forEach(({ geometry, material, offset }) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = offset;
      arrow.add(mesh);
    });
    return arrow;
  }

  createMote({ color, spell }) {
    if (!this.moteMaterials.has(color)) this.moteMaterials.set(color, new THREE.MeshBasicMaterial({ color }));
    const core = new THREE.Mesh(this.moteGeometry, this.moteMaterials.get(color));
    core.scale.setScalar(MOTE_SCALES[spell?.id] ?? 1);
    const mote = new THREE.Group();
    mote.add(core);
    return mote;
  }

  createVisual(payload) {
    return payload.color === undefined ? this.createArrow() : this.createMote(payload);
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

  place({ id, position, velocity, payload, traveled }) {
    if (!this.visuals.has(id)) {
      const visual = this.createVisual(payload);
      this.scene.add(visual);
      this.visuals.set(id, visual);
    }
    const visual = this.visuals.get(id);
    visual.position.set(position.x, position.y, position.z);
    this.aim.set(position.x + velocity.x, position.y + velocity.y, position.z + velocity.z);
    visual.lookAt(this.aim);
    if (payload.color !== undefined) visual.children[0].rotation.set(traveled * SPIN_PER_BLOCK, traveled * SPIN_PER_BLOCK * 0.7, 0);
  }
}
