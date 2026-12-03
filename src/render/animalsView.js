import * as THREE from 'three';
import { animalParts } from './animalModels.js';

const LEG_SWING = 0.5;
const STRIDE_RATE = 6;

function partMesh({ size, at, color }) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshLambertMaterial({ color }));
  mesh.position.fromArray(at);
  return mesh;
}

function legGroup(part) {
  const pivot = new THREE.Group();
  pivot.position.set(part.at[0], part.at[1] + part.size[1] / 2, part.at[2]);
  const mesh = partMesh({ ...part, at: [0, -part.size[1] / 2, 0] });
  pivot.add(mesh);
  return pivot;
}

export class AnimalsView {
  constructor(scene) {
    this.scene = scene;
    this.figures = new Map();
  }

  add(agent) {
    const root = new THREE.Group();
    const { body, legs } = animalParts(agent.species);
    body.forEach((part) => root.add(partMesh(part)));
    const pivots = legs.map((part) => legGroup(part));
    pivots.forEach((pivot) => root.add(pivot));
    this.scene.add(root);
    this.figures.set(agent.id, { root, pivots, phase: 0, last: { ...agent.position } });
  }

  remove(agent) {
    const figure = this.figures.get(agent.id);
    if (figure === undefined) return;
    this.scene.remove(figure.root);
    figure.root.traverse((node) => {
      if (!node.isMesh) return;
      node.geometry.dispose();
      node.material.dispose();
    });
    this.figures.delete(agent.id);
  }

  update(dt, agents) {
    agents.forEach((agent) => {
      const figure = this.figures.get(agent.id);
      if (figure === undefined) return;
      const moved = Math.hypot(agent.position.x - figure.last.x, agent.position.z - figure.last.z);
      figure.phase = moved > 0 ? figure.phase + moved * STRIDE_RATE : 0;
      figure.last = { ...agent.position };
      figure.root.position.set(agent.position.x, agent.position.y, agent.position.z);
      figure.root.rotation.y = agent.yaw;
      figure.pivots.forEach((pivot, index) => {
        pivot.rotation.x = Math.sin(figure.phase + (index % 2) * Math.PI) * LEG_SWING;
      });
    });
  }
}
