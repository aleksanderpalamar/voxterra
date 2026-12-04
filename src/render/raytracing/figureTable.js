import * as THREE from 'three';
import {
  MAX_REFLECTED_FIGURES, MAX_REFLECTED_PARTS, PART_TEXELS, createFigureTable, nearestFirst, packFigures,
} from '../../lighting/reflectedFigures.js';
import { figureSnapshot } from './figureSnapshot.js';
import { writeFigures } from './rayUniforms.js';

function createTexture(data) {
  const texture = new THREE.DataTexture(data, PART_TEXELS, MAX_REFLECTED_PARTS, THREE.RGBAFormat, THREE.FloatType);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

export class FigureTable {
  constructor(uniforms) {
    this.uniforms = uniforms;
    this.data = createFigureTable();
    this.texture = createTexture(this.data);
    uniforms.rtFigureTable.value = this.texture;
  }

  update(avatars, origin) {
    const nearest = nearestFirst(avatars.map((avatar) => ({ anchor: avatar.body.position, avatar })), origin)
      .slice(0, MAX_REFLECTED_FIGURES)
      .map(({ avatar }) => figureSnapshot(avatar))
      .filter((figure) => figure !== null);
    writeFigures(this.uniforms, packFigures(nearest, this.data));
    this.texture.needsUpdate = true;
  }
}
