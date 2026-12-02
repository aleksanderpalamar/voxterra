import * as THREE from 'three';
import { SKY_COLORS } from './renderContext.js';
import { createMoonSprite, createStars, createSunSprite } from './celestialBodies.js';

const DOME_RADIUS = 400;
const STAR_RADIUS = 380;
const SPRITE_DISTANCE = 340;
const SUN_SPRITE_SCALE = 90;
const MOON_SPRITE_SCALE = 70;
const GRADIENT_POWER = 0.6;
const HORIZON_FADE = 0.08;

function horizonOpacity(elevation) {
  return Math.min(Math.max((elevation + HORIZON_FADE) / (2 * HORIZON_FADE), 0), 1);
}

function domeHeights(geometry) {
  const positions = geometry.attributes.position;
  return Float32Array.from({ length: positions.count }, (_, i) => Math.pow(Math.max(positions.getY(i) / DOME_RADIUS, 0), GRADIENT_POWER));
}

function createDome() {
  const geometry = new THREE.SphereGeometry(DOME_RADIUS, 32, 16);
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 3), 3));
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const dome = new THREE.Mesh(geometry, material);
  dome.renderOrder = -3;
  return dome;
}

export class Sky {
  constructor(scene, document) {
    this.dome = createDome();
    this.heights = domeHeights(this.dome.geometry);
    this.stars = createStars(STAR_RADIUS);
    this.sun = createSunSprite(document, SUN_SPRITE_SCALE);
    this.moon = createMoonSprite(document, MOON_SPRITE_SCALE);
    this.sunDirection = new THREE.Vector3(0, 1, 0);
    this.moonDirection = new THREE.Vector3(0, -1, 0);
    this.zenith = new THREE.Color();
    this.horizon = new THREE.Color();
    this.painted = { zenith: null, horizon: null };
    this.setColors(SKY_COLORS.zenith, SKY_COLORS.horizon);
    scene.add(this.dome, this.stars, this.sun, this.moon);
  }

  setVisible(visible) {
    [this.dome, this.stars, this.sun, this.moon].forEach((object) => { object.visible = visible; });
  }

  setColors(zenith, horizon) {
    if (this.painted.zenith === zenith && this.painted.horizon === horizon) return;
    this.painted = { zenith, horizon };
    this.zenith.setHex(zenith);
    this.horizon.setHex(horizon);
    const colors = this.dome.geometry.attributes.color;
    const color = new THREE.Color();
    this.heights.forEach((height, index) => {
      color.lerpColors(this.horizon, this.zenith, height);
      colors.setXYZ(index, color.r, color.g, color.b);
    });
    colors.needsUpdate = true;
  }

  setBodies(sun, moon, starOpacity) {
    this.sunDirection.set(sun.x, sun.y, sun.z);
    this.moonDirection.set(moon.x, moon.y, moon.z);
    this.stars.material.opacity = starOpacity;
    this.sun.material.opacity = horizonOpacity(sun.y);
    this.moon.material.opacity = horizonOpacity(moon.y);
  }

  follow(cameraPosition) {
    this.dome.position.copy(cameraPosition);
    this.stars.position.copy(cameraPosition);
    this.sun.position.copy(cameraPosition).addScaledVector(this.sunDirection, SPRITE_DISTANCE);
    this.moon.position.copy(cameraPosition).addScaledVector(this.moonDirection, SPRITE_DISTANCE);
  }
}
