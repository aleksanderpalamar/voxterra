import * as THREE from 'three';
import { MAX_SHADOW_CASTERS } from '../../lighting/shadowCasters.js';
import { MAX_REFLECTED_FIGURES } from '../../lighting/reflectedFigures.js';

const vectors = (length = MAX_SHADOW_CASTERS) => Array.from({ length }, () => new THREE.Vector3());
const integers = () => new Array(MAX_REFLECTED_FIGURES).fill(0);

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
    rtWaterPhase: { value: 0 },
    rtFigureTable: { value: null },
    rtFigureCount: { value: 0 },
    rtFigureMin: { value: vectors(MAX_REFLECTED_FIGURES) },
    rtFigureMax: { value: vectors(MAX_REFLECTED_FIGURES) },
    rtFigureStart: { value: integers() },
    rtFigureParts: { value: integers() },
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

export function writeFigures(uniforms, ranges) {
  ranges.forEach(({ start, count, min, max }, index) => {
    uniforms.rtFigureMin.value[index].fromArray(min);
    uniforms.rtFigureMax.value[index].fromArray(max);
    uniforms.rtFigureStart.value[index] = start;
    uniforms.rtFigureParts.value[index] = count;
  });
  uniforms.rtFigureCount.value = ranges.length;
}
