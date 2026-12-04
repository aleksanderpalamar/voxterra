import { Sky } from './sky.js';
import { Clouds } from './clouds.js';
import { BlockHighlight } from './blockHighlight.js';
import { ChunkRenderer } from './chunkRenderer.js';
import { MeshPipeline } from './meshPipeline.js';
import { Atmosphere } from './atmosphere.js';
import { DayNightView } from './dayNightView.js';
import { buildChunkMesh } from './chunkMesher.js';
import { createChunkTint } from './chunkTint.js';
import { chunkBounds, chunkCoordinate } from '../world/chunkLayout.js';
import { mediumAt } from '../world/fluids.js';
import { shapeBounds, shapeOf } from '../world/blockShapes.js';

export class WorldView {
  constructor({ context, document, source, height, materials, tileUv, sampleClimate, seed, mesher, lighting, onError }) {
    this.context = context;
    this.source = source;
    const { scene, camera } = context;
    this.lighting = lighting;
    this.sky = new Sky(scene, document);
    this.clouds = new Clouds(scene, seed);
    this.atmosphere = new Atmosphere({ scene, camera, sky: this.sky, clouds: this.clouds });
    this.dayNight = new DayNightView({ lighting: this.lighting, sky: this.sky, clouds: this.clouds, atmosphere: this.atmosphere });
    this.highlight = new BlockHighlight(scene);
    this.chunks = new ChunkRenderer(scene, materials);
    this.meshes = new MeshPipeline({
      isMeshable: source.isChunkMeshable,
      mesher,
      meshNow: (chunkX, chunkZ) => {
        const bounds = chunkBounds(chunkX, chunkZ, height);
        return buildChunkMesh(source, bounds, tileUv, createChunkTint(sampleClimate, bounds));
      },
      sink: this.chunks,
      onError,
    });
  }

  build(center) {
    return this.meshes.buildAll(chunkCoordinate(center.x), chunkCoordinate(center.z));
  }

  handleChunkLoaded(chunkX, chunkZ) {
    this.meshes.handleChunkLoaded(chunkX, chunkZ);
    this.lighting.markChunk(chunkX, chunkZ);
  }

  handleChunkUnloaded(chunkX, chunkZ) {
    this.meshes.handleChunkUnloaded(chunkX, chunkZ);
    this.lighting.markChunk(chunkX, chunkZ);
  }

  invalidateBlock(x, z) {
    this.meshes.invalidateBlock(x, z);
    this.lighting.markColumn(x, z);
  }

  castShadows(boxes) {
    this.lighting.setCasters(boxes);
  }

  reflectFigures(avatars, origin) {
    this.lighting.setFigures(avatars, origin);
  }

  setTime(hour) {
    this.dayNight.apply(hour);
  }

  update(dt, viewpoint, position, target) {
    const { camera } = this.context;
    const eye = viewpoint.position;
    camera.position.set(eye.x, eye.y, eye.z);
    camera.rotation.set(viewpoint.pitch, viewpoint.yaw, 0);
    this.atmosphere.apply(mediumAt(this.source.getBlock, eye.x, eye.y, eye.z));
    this.meshes.update(chunkCoordinate(position.x), chunkCoordinate(position.z));
    this.lighting.update(position);
    this.lighting.animateWater(dt);
    this.sky.follow(camera.position);
    this.clouds.update(dt, camera.position);
    this.updateHighlight(target);
  }

  updateHighlight(target) {
    if (target === null) {
      this.highlight.hide();
      return;
    }
    const { x, y, z } = target.position;
    this.highlight.show(target.position, shapeBounds(shapeOf(this.source.getBlock(x, y, z))));
  }

  render() {
    this.lighting.trace();
    this.context.render();
  }
}
