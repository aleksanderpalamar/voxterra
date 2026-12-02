import * as THREE from 'three';
import { MAX_PARTICLES, particleLook } from '../effects/particles.js';

const MAX_POINT_PIXELS = 48;

const VERTEX_SHADER = `
attribute float size;
attribute vec4 tint;
uniform float scale;
uniform float maxSize;
varying vec4 vTint;
void main() {
  vTint = tint;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = min(maxSize, size * scale / max(0.1, -view.z));
  gl_Position = projectionMatrix * view;
}`;

const FRAGMENT_SHADER = `
varying vec4 vTint;
void main() {
  vec2 offset = gl_PointCoord - vec2(0.5);
  float glow = smoothstep(0.5, 0.0, length(offset));
  if (glow <= 0.0) discard;
  gl_FragColor = vec4(vTint.rgb, vTint.a * glow);
}`;

function attribute(geometry, name, itemSize) {
  const buffer = new THREE.BufferAttribute(new Float32Array(MAX_PARTICLES * itemSize), itemSize);
  buffer.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute(name, buffer);
  return buffer;
}

export class ParticlesView {
  constructor({ scene, camera, renderer }) {
    this.camera = camera;
    this.renderer = renderer;
    this.geometry = new THREE.BufferGeometry();
    this.positions = attribute(this.geometry, 'position', 3);
    this.sizes = attribute(this.geometry, 'size', 1);
    this.tints = attribute(this.geometry, 'tint', 4);
    this.material = new THREE.ShaderMaterial({
      uniforms: { scale: { value: 1 }, maxSize: { value: MAX_POINT_PIXELS } },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  update(particles) {
    this.material.uniforms.scale.value = this.renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    particles.forEach((particle, index) => this.write(index, particle));
    this.geometry.setDrawRange(0, particles.length);
    [this.positions, this.sizes, this.tints].forEach((buffer) => { buffer.needsUpdate = true; });
  }

  write(index, particle) {
    const { size, color, alpha } = particleLook(particle);
    this.positions.setXYZ(index, particle.x, particle.y, particle.z);
    this.sizes.setX(index, size);
    this.tints.setXYZW(index, color[0], color[1], color[2], alpha);
  }
}
