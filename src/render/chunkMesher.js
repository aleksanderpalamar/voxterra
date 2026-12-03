import { RenderLayer, renderLayerOf } from '../world/blockTypes.js';
import { FACES } from './faceDefinitions.js';
import { AO_BRIGHTNESS, quadIndices, vertexOcclusion } from './ambientOcclusion.js';
import { createMeshBuffers, pushVertex, toMeshData } from './meshBuffers.js';
import { appendWaterFaces } from './waterMesher.js';
import { NEUTRAL_TINT } from './climateTint.js';
import { appendShapedFaces } from './shapedMesher.js';
import { shapeOf } from '../world/blockShapes.js';

const withoutTint = () => NEUTRAL_TINT;

function appendSolidFace(buffers, source, face, x, y, z, uvRect, tintAtCorner) {
  const baseIndex = buffers.positions.length / 3;
  const occlusion = face.corners.map((corner) => vertexOcclusion(source.isOccluding, x, y, z, face, corner));
  face.corners.forEach((corner, cornerIndex) => {
    const [cx, cy, cz] = corner.position;
    const shade = AO_BRIGHTNESS[occlusion[cornerIndex]];
    pushVertex(buffers, [x + cx, y + cy, z + cz], face.normal, corner.uv, uvRect, shade, tintAtCorner(x + cx, z + cz));
  });
  buffers.indices.push(...quadIndices(baseIndex, occlusion));
}

function appendSolidFaces(buffers, source, blockType, x, y, z, appearance) {
  const tintAtCorner = (cornerX, cornerZ) => appearance.tintAt(blockType, cornerX, cornerZ);
  for (const face of FACES) {
    const [nx, ny, nz] = face.normal;
    if (source.isOpaque(x + nx, y + ny, z + nz)) continue;
    appendSolidFace(buffers, source, face, x, y, z, appearance.tileUv(blockType, face.direction), tintAtCorner);
  }
}

export function buildChunkMesh(source, bounds, tileUv, tintAt = withoutTint) {
  const appearance = { tileUv, tintAt };
  const solid = createMeshBuffers();
  const water = createMeshBuffers();
  for (let y = bounds.minY; y < bounds.maxY; y++) {
    for (let z = bounds.minZ; z < bounds.maxZ; z++) {
      for (let x = bounds.minX; x < bounds.maxX; x++) {
        const blockType = source.getBlock(x, y, z);
        const layer = renderLayerOf(blockType);
        const shape = layer === RenderLayer.SOLID ? shapeOf(blockType) : null;
        if (shape !== null) appendShapedFaces(solid, source, blockType, shape, [x, y, z], tileUv);
        else if (layer === RenderLayer.SOLID) appendSolidFaces(solid, source, blockType, x, y, z, appearance);
        else if (layer === RenderLayer.WATER) appendWaterFaces(water, source, blockType, x, y, z, tileUv);
      }
    }
  }
  return { solid: toMeshData(solid), water: toMeshData(water) };
}
