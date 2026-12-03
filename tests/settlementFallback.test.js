import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { BlockType } from '../src/world/blockTypes.js';
import { SITE_CELL_SIZE, siteCells } from '../src/society/regions.js';
import { doorstep } from '../src/settlement/settlementPaths.js';
import { penHerds } from '../src/animals/herds.js';

const generator = new ChunkGenerator(47);
const boldddeep = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(boldddeep);

const BEFORE = [['hall', -98, -125], ['shrine', -97, -133], ['guard-post', -76, -132], ['workshop', -88, -143], ['shed', -97, -143], ['workshop', -78, -143], ['shop', -87, -123], ['house', -107, -155], ['house', -77, -155], ['house', -97, -155], ['house', -77, -115], ['house', -67, -155], ['house', -107, -125], ['house', -107, -145], ['house', -107, -165], ['house', -117, -155], ['house', -57, -155], ['house', -97, -165], ['house', -117, -125], ['house', -87, -165], ['house', -77, -105], ['house', -117, -145], ['house', -87, -105], ['house', -117, -165], ['house', -57, -165], ['house', -67, -165]];

test('seed 47: Boldddeep, nas montanhas, ganha o curral no plano final', () => {
  const pens = plan.buildings.filter((building) => building.kind === 'pen');
  assert.equal(pens.length, 1);
  const [pen] = pens;
  const cell = siteCells(boldddeep.regionX, boldddeep.regionZ)[boldddeep.cellIndex];
  assert.ok(pen.minX >= cell.originX && pen.minX + pen.width <= cell.originX + SITE_CELL_SIZE);
  assert.ok(pen.minZ >= cell.originZ && pen.minZ + pen.depth <= cell.originZ + SITE_CELL_SIZE);
  const others = plan.buildings.filter((building) => building !== pen);
  others.forEach((other) => {
    const apart = pen.minX + pen.width < other.minX || other.minX + other.width < pen.minX || pen.minZ + pen.depth < other.minZ || other.minZ + other.depth < pen.minZ;
    assert.ok(apart, `curral encosta em ${other.kind}`);
  });
});

test('seed 47: as construções já colocadas continuam no mesmo lugar', () => {
  assert.deepEqual(plan.buildings.filter((building) => building.kind !== 'pen').map(({ kind, minX, minZ }) => [kind, minX, minZ]), BEFORE);
});

test('seed 47: o curral tem porteira acessível e os animais nascem sobre o chão de grama dele', () => {
  const pen = plan.buildings.find((building) => building.kind === 'pen');
  const chunks = new Map();
  const getBlock = (x, y, z) => {
    const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
    if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
    return chunks.get(key).getBlock(x, y, z);
  };
  const [stepX, stepZ] = doorstep(pen);
  assert.equal(getBlock(stepX, pen.padY + 1, stepZ), BlockType.AIR, 'chão livre diante da porteira');
  assert.equal(getBlock(stepX, pen.padY + 2, stepZ), BlockType.AIR);
  const herd = penHerds(plan);
  assert.ok(herd.length > 0);
  herd.forEach(({ spawn }) => {
    assert.equal(getBlock(Math.floor(spawn.x), spawn.y - 1, Math.floor(spawn.z)), BlockType.GRASS);
    assert.equal(getBlock(Math.floor(spawn.x), spawn.y, Math.floor(spawn.z)), BlockType.AIR);
  });
});
