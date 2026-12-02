import * as THREE from 'three';
import { createRandom } from '../core/random.js';

const GLOW_TEXTURE_SIZE = 128;
const STAR_COUNT = 700;
const STAR_SEED = 0x57a2;

function paintGlow(document, stops) {
  const canvas = document.createElement('canvas');
  canvas.width = GLOW_TEXTURE_SIZE;
  canvas.height = GLOW_TEXTURE_SIZE;
  const context = canvas.getContext('2d');
  const center = GLOW_TEXTURE_SIZE / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, GLOW_TEXTURE_SIZE, GLOW_TEXTURE_SIZE);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const SUN_STOPS = Object.freeze([
  [0, 'rgba(255, 255, 245, 1)'],
  [0.18, 'rgba(255, 248, 220, 1)'],
  [0.3, 'rgba(255, 236, 180, 0.45)'],
  [1, 'rgba(255, 230, 170, 0)'],
]);

const MOON_STOPS = Object.freeze([
  [0, 'rgba(240, 244, 255, 1)'],
  [0.14, 'rgba(226, 232, 250, 1)'],
  [0.17, 'rgba(200, 214, 245, 0.35)'],
  [1, 'rgba(160, 180, 230, 0)'],
]);

export function createGlowSprite(document, stops, scale) {
  const material = new THREE.SpriteMaterial({ map: paintGlow(document, stops), fog: false, depthWrite: false, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.setScalar(scale);
  sprite.renderOrder = -1;
  return sprite;
}

export function createSunSprite(document, scale) {
  return createGlowSprite(document, SUN_STOPS, scale);
}

export function createMoonSprite(document, scale) {
  return createGlowSprite(document, MOON_STOPS, scale);
}

function starPositions(radius) {
  const random = createRandom(STAR_SEED);
  const positions = new Float32Array(STAR_COUNT * 3);
  for (let index = 0; index < STAR_COUNT; index += 1) {
    const azimuth = random() * Math.PI * 2;
    const height = 0.05 + random() * 0.95;
    const ring = Math.sqrt(1 - height * height);
    positions.set([Math.cos(azimuth) * ring * radius, height * radius, Math.sin(azimuth) * ring * radius], index * 3);
  }
  return positions;
}

export function createStars(radius) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(starPositions(radius), 3));
  const material = new THREE.PointsMaterial({
    color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false,
  });
  const stars = new THREE.Points(geometry, material);
  stars.renderOrder = -2;
  stars.frustumCulled = false;
  return stars;
}
