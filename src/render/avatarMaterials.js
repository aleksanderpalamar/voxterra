import * as THREE from 'three';
import { Surface } from '../appearance/avatarSkeleton.js';
import { BOX_FACES, isComposite, paintAvatarSurface } from './avatarPainters.js';
import { AVATAR_TEXTURE_SIZE } from './avatarPatterns.js';

const GLOW_INTENSITY = 0.6;

function seedOf(text) {
  return [...text].reduce((hash, character) => Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0, 2166136261);
}

function flipRows(pixels) {
  const rowLength = AVATAR_TEXTURE_SIZE * 4;
  const flipped = new Uint8ClampedArray(pixels.length);
  for (let row = 0; row < AVATAR_TEXTURE_SIZE; row += 1) {
    const source = (AVATAR_TEXTURE_SIZE - 1 - row) * rowLength;
    flipped.set(pixels.subarray(source, source + rowLength), row * rowLength);
  }
  return flipped;
}

function createTexture(pixels) {
  const texture = new THREE.DataTexture(flipRows(pixels), AVATAR_TEXTURE_SIZE, AVATAR_TEXTURE_SIZE, THREE.RGBAFormat);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createMaterial(part, face) {
  const map = createTexture(paintAvatarSurface(part.surface, part.colors, face, seedOf(part.id)));
  if (part.surface !== Surface.GLOW) return new THREE.MeshLambertMaterial({ map });
  return new THREE.MeshLambertMaterial({ map, emissive: part.colors.base, emissiveIntensity: GLOW_INTENSITY });
}

export function materialsFor(part) {
  if (!isComposite(part.surface)) return createMaterial(part, BOX_FACES[0]);
  return BOX_FACES.map((face) => createMaterial(part, face));
}

export function disposeMaterials(materials) {
  [materials].flat().forEach((material) => {
    material.map?.dispose();
    material.dispose();
  });
}
