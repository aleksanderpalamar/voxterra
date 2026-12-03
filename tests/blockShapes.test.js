import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { BedPart, Facing, bedBlock, bedPartner, facingOfLook } from '../src/world/beds.js';
import { hasShape, shapeOf } from '../src/world/blockShapes.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { createMeshBuffers } from '../src/render/meshBuffers.js';
import { appendShapedFaces } from '../src/render/shapedMesher.js';
import { FACES } from '../src/render/faceDefinitions.js';

const top = (block) => Math.max(...shapeOf(block).map((part) => part.max[1]));

test('cama, mesa, banco e baú têm formato próprio; a bancada é um bloco inteiro', () => {
  assert.equal(top(BlockType.BED), 9 / 16);
  assert.equal(top(BlockType.BENCH), 10 / 16);
  assert.equal(top(BlockType.CHEST), 14 / 16);
  assert.equal(top(BlockType.TABLE), 1);
  assert.ok(shapeOf(BlockType.TABLE).some((part) => part.max[0] - part.min[0] < 0.2), 'pernas finas');
  assert.equal(hasShape(BlockType.WORKBENCH), false);
  assert.equal(hasShape(BlockType.STONE), false);
});

test('a cama tem duas metades: o pé aponta para a cabeceira na direção do olhar', () => {
  assert.equal(facingOfLook({ x: 0.2, z: -0.9 }), Facing.NORTH);
  assert.equal(facingOfLook({ x: 0.9, z: 0.3 }), Facing.EAST);
  const foot = bedBlock(BedPart.FOOT, Facing.EAST);
  assert.deepEqual(bedPartner(foot, { x: 4, y: 10, z: 2 }), { position: { x: 5, y: 10, z: 2 }, block: bedBlock(BedPart.HEAD, Facing.EAST) });
  assert.deepEqual(bedPartner(bedBlock(BedPart.HEAD, Facing.EAST), { x: 5, y: 10, z: 2 }).position, { x: 4, y: 10, z: 2 });
  assert.equal(bedPartner(BlockType.STONE, { x: 0, y: 0, z: 0 }), null);
});

test('dá para ficar em pé sobre a cama, na altura do colchão', () => {
  const bed = bedBlock(BedPart.FOOT, Facing.NORTH);
  const collider = new VoxelCollider((x, y, z) => y < 10 || (x === 0 && y === 10 && z === 0), (x, y, z) => (y === 10 && x === 0 && z === 0 ? shapeOf(bed) : null));
  const position = { x: 0.5, y: 11, z: 0.5 };
  const velocity = { x: 0, y: -5, z: 0 };
  const report = collider.move(position, velocity, 0.5, { width: 0.6, height: 1.8 });
  assert.equal(report.grounded, true);
  assert.ok(Math.abs(position.y - (10 + 9 / 16)) < 1e-3, `y = ${position.y}`);
});

test('um formato do tamanho do bloco é desenhado igual a um bloco comum', () => {
  const buffers = createMeshBuffers();
  const full = [{ min: [0, 0, 0], max: [1, 1, 1], look: null }];
  appendShapedFaces(buffers, { isOpaque: () => false }, BlockType.CHEST, full, [0, 0, 0], () => ({ u0: 0, u1: 1, v0: 0, v1: 1 }));
  assert.deepEqual(buffers.uvs, FACES.flatMap((face) => face.corners.flatMap((corner) => corner.uv)));
  assert.deepEqual(buffers.positions, FACES.flatMap((face) => face.corners.flatMap((corner) => corner.position)));
});

test('faces encostadas num bloco opaco não são desenhadas', () => {
  const buffers = createMeshBuffers();
  appendShapedFaces(buffers, { isOpaque: () => true }, BlockType.TABLE, shapeOf(BlockType.TABLE), [0, 0, 0], () => ({ u0: 0, u1: 1, v0: 0, v1: 1 }));
  const quads = buffers.positions.length / 12;
  assert.equal(quads, 6 * 5 - 4 - 1 - 4, 'sem as laterais e o topo do tampo nem as bases das pernas');
});
