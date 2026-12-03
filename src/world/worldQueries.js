import { isOpaqueBlock, isSolidBlock, isTargetableBlock } from './blockTypes.js';
import { hasShape, shapeOf } from './blockShapes.js';
import { rayHitsShape } from './shapeRay.js';

export function createCollisionQuery(world) {
  return (x, y, z) => {
    if (y >= world.height) return false;
    if (!world.contains(x, y, z)) return true;
    return isSolidBlock(world.getBlock(x, y, z));
  };
}

export function createOcclusionQuery(world) {
  return (x, y, z) => {
    if (y < 0) return true;
    const block = world.getBlock(x, y, z);
    return isSolidBlock(block) && !hasShape(block);
  };
}

export function createShapeQuery(world) {
  return (x, y, z) => (world.contains(x, y, z) ? shapeOf(world.getBlock(x, y, z)) : null);
}

export function createOpacityQuery(world) {
  return (x, y, z) => {
    if (y < 0) return true;
    return isOpaqueBlock(world.getBlock(x, y, z));
  };
}

export function createMeshSource(blocks) {
  return {
    getBlock: (x, y, z) => blocks.getBlock(x, y, z),
    isOpaque: createOpacityQuery(blocks),
    isOccluding: createOcclusionQuery(blocks),
  };
}

export function createRenderSource(world) {
  return {
    ...createMeshSource(world),
    isChunkMeshable: (chunkX, chunkZ) => world.hasNeighborhood(chunkX, chunkZ),
  };
}

export function createTargetQuery(world) {
  return (x, y, z, origin, direction) => {
    const block = world.getBlock(x, y, z);
    if (!isTargetableBlock(block)) return false;
    const shape = shapeOf(block);
    if (shape === null || origin === undefined) return true;
    return rayHitsShape(shape, [x, y, z], origin, direction);
  };
}
