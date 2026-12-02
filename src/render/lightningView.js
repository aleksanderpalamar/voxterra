import * as THREE from 'three';
import { EFFECT_STYLES } from '../effects/effectStyles.js';

const MAX_POINTS = 32;

export class LightningView {
  constructor(scene) {
    this.scene = scene;
    this.lines = [];
  }

  createLine() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_POINTS * 3), 3));
    const material = new THREE.LineBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(geometry, material);
    line.frustumCulled = false;
    this.scene.add(line);
    return line;
  }

  update(bolts) {
    while (this.lines.length < bolts.length) this.lines.push(this.createLine());
    this.lines.forEach((line, index) => {
      line.visible = index < bolts.length;
      if (line.visible) this.draw(line, bolts[index]);
    });
  }

  draw(line, bolt) {
    const positions = line.geometry.getAttribute('position');
    bolt.points.slice(0, MAX_POINTS).forEach(({ x, y, z }, index) => positions.setXYZ(index, x, y, z));
    positions.needsUpdate = true;
    line.geometry.setDrawRange(0, Math.min(bolt.points.length, MAX_POINTS));
    line.material.color.setHex(EFFECT_STYLES[bolt.style].palette[0]);
  }
}
