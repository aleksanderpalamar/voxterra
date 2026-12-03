import { FACES } from './faceDefinitions.js';
import { AO_BRIGHTNESS, quadIndices } from './ambientOcclusion.js';
import { pushVertex } from './meshBuffers.js';

const FULL_LIGHT = Object.freeze([3, 3, 3, 3]);
const SHADE = AO_BRIGHTNESS[3];

function followsAxis(face, uvIndex, axis) {
  const [first] = face.corners;
  return face.corners.every((corner) => (corner.uv[uvIndex] === first.uv[uvIndex]) === (corner.position[axis] === first.position[axis]));
}

function tangentFor(face, uvIndex) {
  const axis = face.tangents.find((candidate) => followsAxis(face, uvIndex, candidate));
  const flipped = face.corners[0].uv[uvIndex] !== face.corners[0].position[axis];
  return { axis, flipped };
}

const FACE_UV_AXES = new Map(FACES.map((face) => [face, [tangentFor(face, 0), tangentFor(face, 1)]]));

function onCellBoundary(face, part) {
  const axis = face.normal.findIndex((value) => value !== 0);
  return face.normal[axis] > 0 ? part.max[axis] === 1 : part.min[axis] === 0;
}

function cornerPoint(part, corner) {
  return corner.position.map((unit, axis) => (unit === 0 ? part.min[axis] : part.max[axis]));
}

function cornerUv(face, point) {
  return FACE_UV_AXES.get(face).map(({ axis, flipped }) => (flipped ? 1 - point[axis] : point[axis]));
}

function appendPartFace(buffers, face, part, origin, uvRect) {
  const baseIndex = buffers.positions.length / 3;
  face.corners.forEach((corner) => {
    const point = cornerPoint(part, corner);
    const position = point.map((value, axis) => value + origin[axis]);
    pushVertex(buffers, position, face.normal, cornerUv(face, point), uvRect, SHADE, [1, 1, 1]);
  });
  buffers.indices.push(...quadIndices(baseIndex, FULL_LIGHT));
}

export function appendShapedFaces(buffers, source, blockType, shape, origin, tileUv) {
  const [x, y, z] = origin;
  shape.forEach((part) => FACES.forEach((face) => {
    const [nx, ny, nz] = face.normal;
    if (onCellBoundary(face, part) && source.isOpaque(x + nx, y + ny, z + nz)) return;
    appendPartFace(buffers, face, part, origin, tileUv(part.look ?? blockType, face.direction));
  }));
}
