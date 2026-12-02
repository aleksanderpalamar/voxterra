import * as THREE from 'three';
import { PROBE_ATLAS_COLUMNS, PROBE_SIZE } from '../../lighting/probeWindow.js';
import { PROBE_FRAGMENT_SHADER, PROBE_TUNING, PROBE_VERTEX_SHADER } from './probeShader.js';

const ATLAS_SIZE = PROBE_SIZE * PROBE_ATLAS_COLUMNS;

function createTarget() {
  return new THREE.WebGLRenderTarget(ATLAS_SIZE, ATLAS_SIZE, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: false,
    generateMipmaps: false,
  });
}

function createPass(uniforms) {
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: PROBE_VERTEX_SHADER,
    fragmentShader: PROBE_FRAGMENT_SHADER,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  return { scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}

export class ProbeVolume {
  constructor(sharedUniforms) {
    this.targets = [createTarget(), createTarget()];
    this.current = 0;
    this.frame = 0;
    this.uniforms = {
      ...sharedUniforms,
      rtHistory: { value: this.targets[0].texture },
      rtProbeCellMin: { value: [0, 0, 0] },
      rtFrame: { value: 0 },
      rtHysteresis: { value: PROBE_TUNING.hysteresis },
    };
    this.pass = createPass(this.uniforms);
  }

  get texture() {
    return this.targets[this.current].texture;
  }

  update(renderer, origin) {
    const next = this.targets[1 - this.current];
    this.frame += 1;
    this.uniforms.rtHistory.value = this.texture;
    this.uniforms.rtProbeCellMin.value = [origin.x, origin.y, origin.z];
    this.uniforms.rtFrame.value = this.frame % 65536;
    const previousTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(next);
    renderer.render(this.pass.scene, this.pass.camera);
    renderer.setRenderTarget(previousTarget);
    this.current = 1 - this.current;
  }
}
