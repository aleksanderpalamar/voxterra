import { CHUNK_SIZE, chunkCoordinate } from '../../world/chunkLayout.js';
import { VoxelSync } from '../../lighting/voxelSync.js';
import { encodeChunkVoxels } from '../../lighting/chunkVoxels.js';
import { probeOrigin } from '../../lighting/probeWindow.js';
import { skyLight, skyReflection } from '../../lighting/skyLight.js';
import { VoxelTexture } from './voxelTexture.js';
import { ProbeVolume } from './probeVolume.js';
import { FigureTable } from './figureTable.js';
import { WaterClock } from '../waterMotion.js';
import { createRayUniforms, writeCasters } from './rayUniforms.js';
import { RayVariant, adoptScene, applyRayLighting } from './rayMaterials.js';

const UPLOADS_PER_FRAME = 8;

export class RayLighting {
  constructor({ context, height, palette, chunkBlocks }) {
    this.context = context;
    this.height = height;
    this.palette = palette;
    this.chunkBlocks = chunkBlocks;
    this.uniforms = createRayUniforms();
    this.sync = new VoxelSync();
    this.voxels = new VoxelTexture(height);
    this.probes = new ProbeVolume(this.uniforms);
    this.figures = new FigureTable(this.uniforms);
    this.waterClock = new WaterClock();
    this.uniforms.rtVoxels.value = this.voxels.texture;
    this.origin = null;
  }

  adoptTerrain(material) {
    applyRayLighting(material, this.uniforms, RayVariant.TERRAIN);
  }

  adoptWater(material) {
    applyRayLighting(material, this.uniforms, RayVariant.WATER);
  }

  markChunk(chunkX, chunkZ) {
    this.sync.markChunk(chunkX, chunkZ);
  }

  markColumn(x, z) {
    this.sync.markChunk(chunkCoordinate(x), chunkCoordinate(z));
  }

  setSun(direction, color, intensity) {
    this.uniforms.rtSunDirection.value.set(direction.x, direction.y, direction.z).normalize();
    this.uniforms.rtSunColor.value.setHex(color).multiplyScalar(intensity);
  }

  setSky(palette) {
    const light = skyLight(palette);
    this.uniforms.rtSkyZenith.value.fromArray(light.zenith);
    this.uniforms.rtSkyHorizon.value.fromArray(light.horizon);
    this.uniforms.rtAmbient.value.fromArray(light.ambient);
    const mirrored = skyReflection(palette);
    this.uniforms.rtReflectZenith.value.fromArray(mirrored.zenith);
    this.uniforms.rtReflectHorizon.value.fromArray(mirrored.horizon);
  }

  setCasters(boxes) {
    writeCasters(this.uniforms, boxes);
  }

  animateWater(dt) {
    this.uniforms.rtWaterPhase.value = this.waterClock.advance(dt);
  }

  setFigures(avatars, origin) {
    this.figures.update(avatars, origin);
  }

  update(position) {
    this.sync.recenter(chunkCoordinate(position.x), chunkCoordinate(position.z));
    this.sync.drain(UPLOADS_PER_FRAME).forEach((upload) => this.upload(upload));
    const { minChunkX, minChunkZ } = this.sync.window;
    this.uniforms.rtVoxelMin.value[0] = minChunkX * CHUNK_SIZE;
    this.uniforms.rtVoxelMin.value[1] = minChunkZ * CHUNK_SIZE;
    this.origin = probeOrigin(position);
    this.uniforms.rtProbeMin.value.set(this.origin.x, this.origin.y, this.origin.z);
  }

  upload({ chunkX, chunkZ, slotX, slotZ }) {
    encodeChunkVoxels(this.chunkBlocks(chunkX, chunkZ), this.height, this.palette, this.voxels.sliceData);
    this.voxels.upload(this.context.renderer, slotX, slotZ);
  }

  trace() {
    if (this.origin === null) return;
    adoptScene(this.context.scene, this.uniforms);
    adoptScene(this.context.overlay, this.uniforms);
    this.probes.update(this.context.renderer, this.origin);
    this.uniforms.rtProbes.value = this.probes.texture;
  }
}
