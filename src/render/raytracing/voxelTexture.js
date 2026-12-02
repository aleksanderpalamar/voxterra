import * as THREE from 'three';
import { CHUNK_SIZE } from '../../world/chunkLayout.js';
import { WINDOW_CHUNKS } from '../../lighting/voxelWindow.js';
import { VOXEL_STRIDE } from '../../lighting/chunkVoxels.js';

const WINDOW_BLOCKS = WINDOW_CHUNKS * CHUNK_SIZE;

function createVolumeTexture(width, height, depth) {
  const texture = new THREE.Data3DTexture(new Uint8Array(width * height * depth * VOXEL_STRIDE), width, height, depth);
  Object.assign(texture, {
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    unpackAlignment: 1,
    generateMipmaps: false,
  });
  texture.needsUpdate = true;
  return texture;
}

export class VoxelTexture {
  constructor(height) {
    this.texture = createVolumeTexture(WINDOW_BLOCKS, height, WINDOW_BLOCKS);
    this.slice = createVolumeTexture(CHUNK_SIZE, height, CHUNK_SIZE);
    this.position = new THREE.Vector3();
  }

  get sliceData() {
    return this.slice.image.data;
  }

  upload(renderer, slotX, slotZ) {
    this.position.set(slotX * CHUNK_SIZE, 0, slotZ * CHUNK_SIZE);
    renderer.resetState();
    renderer.copyTextureToTexture(this.slice, this.texture, null, this.position);
  }
}
