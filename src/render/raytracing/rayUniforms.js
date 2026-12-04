import * as THREE from 'three';
import { MAX_SHADOW_CASTERS } from '../../lighting/shadowCasters.js';

const vectors = () => Array.from({ length: MAX_SHADOW_CASTERS }, () => new THREE.Vector3());

export function createRayUniforms() {
  return {
    rtVoxels: { value: null },
    rtVoxelMin: { value: [0, 0] },
    rtProbes: { value: null },
    rtProbeMin: { value: new THREE.Vector3() },
    rtSunDirection: { value: new THREE.Vector3(0, 1, 0) },
    rtSunColor: { value: new THREE.Color() },
    rtAmbient: { value: new THREE.Vector3() },
    rtSkyZenith: { value: new THREE.Vector3() },
    rtSkyHorizon: { value: new THREE.Vector3() },
    rtReflectZenith: { value: new THREE.Vector3() },
    rtReflectHorizon: { value: new THREE.Vector3() },
    rtCasterCount: { value: 0 },
    rtCasterMin: { value: vectors() },
    rtCasterMax: { value: vectors() },
  };
}

export function writeCasters(uniforms, boxes) {
  const count = Math.min(boxes.length, MAX_SHADOW_CASTERS);
  for (let index = 0; index < count; index++) {
    const box = boxes[index];
    uniforms.rtCasterMin.value[index].set(box.minX, box.minY, box.minZ);
    uniforms.rtCasterMax.value[index].set(box.maxX, box.maxY, box.maxZ);
  }
  uniforms.rtCasterCount.value = count;
}
