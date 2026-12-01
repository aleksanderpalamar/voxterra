import * as THREE from 'three';

const BAG_COLOR = 0x8a5a2b;
const TIE_COLOR = 0xd9b04a;
const HOVER_HEIGHT = 0.35;
const BEAM_HEIGHT = 12;
const BEAM_COLOR = 0xffd27a;

function createBagMesh() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.4), new THREE.MeshBasicMaterial({ color: BAG_COLOR }));
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.2), new THREE.MeshBasicMaterial({ color: TIE_COLOR }));
  tie.position.y = 0.28;
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, BEAM_HEIGHT, 0.08),
    new THREE.MeshBasicMaterial({ color: BEAM_COLOR, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  beam.position.y = BEAM_HEIGHT / 2 + 0.3;
  group.add(body, tie, beam);
  return group;
}

function keyOf({ position }) {
  return `${position.x},${position.y},${position.z}`;
}

export class StashMarkers {
  constructor(scene) {
    this.scene = scene;
    this.markers = new Map();
  }

  sync(stashes) {
    const keys = new Set(stashes.map(keyOf));
    [...this.markers.keys()].filter((key) => !keys.has(key)).forEach((key) => {
      this.scene.remove(this.markers.get(key));
      this.markers.delete(key);
    });
    stashes.filter((stash) => !this.markers.has(keyOf(stash))).forEach((stash) => {
      const marker = createBagMesh();
      marker.position.set(stash.position.x, stash.position.y + HOVER_HEIGHT, stash.position.z);
      this.scene.add(marker);
      this.markers.set(keyOf(stash), marker);
    });
  }
}
