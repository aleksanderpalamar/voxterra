import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { BlockType, isSolidBlock } from '../src/world/blockTypes.js';
import { LightClass, lightClassOf } from '../src/lighting/lightClass.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { createShapeQuery } from '../src/world/worldQueries.js';
import { doorstep } from '../src/settlement/settlementPaths.js';
import { ResidentSimulation } from '../src/npc/residentSimulation.js';
import { Routine } from '../src/npc/schedule.js';

const HEIGHT = 96;
const generator = new ChunkGenerator(47, HEIGHT);
const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(village);
const chunks = new Map();
const world = {
  contains: (x, y) => y >= 0 && y < HEIGHT,
  getBlock: (x, y, z) => {
    const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
    if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
    return y < 0 || y >= HEIGHT ? 0 : chunks.get(key).getBlock(x, y, z);
  },
};

test('tochas e lanternas iluminam como a fogueira', () => {
  assert.equal(lightClassOf(BlockType.TORCH), LightClass.EMISSIVE);
  assert.equal(lightClassOf(BlockType.LANTERN), LightClass.EMISSIVE);
});

test('a praça e os caminhos de Boldddeep têm postes com tocha, sem bloquear porta, caminho ou poço', () => {
  const center = village.position;
  const plaza = plan.lamps.filter(({ x, z }) => Math.max(Math.abs(x - center.x), Math.abs(z - center.z)) <= 4);
  assert.ok(plaza.length >= 2, `${plaza.length} postes na praça`);
  assert.ok(plan.lamps.length > plaza.length, 'há postes ao longo dos caminhos');
  const blocked = new Set([...plan.paths.map(([x, z]) => `${x},${z}`), ...plan.entrances.map(({ x, z }) => `${x},${z}`), ...plan.buildings.map((b) => doorstep(b).join(','))]);
  plan.lamps.forEach(({ x, y, z }) => {
    assert.equal(blocked.has(`${x},${z}`), false, `poste em ${x},${z} bloqueia passagem`);
    assert.equal(world.getBlock(x, y + 1, z), BlockType.TORCH);
    assert.ok(isSolidBlock(world.getBlock(x, y, z)), 'poste');
  });
});

test('os prédios públicos de Boldddeep têm lanterna junto à porta', () => {
  const hall = plan.buildings.find((building) => building.kind === 'hall');
  let found = false;
  for (let x = hall.minX; x < hall.minX + hall.width; x += 1) for (let z = hall.minZ; z < hall.minZ + hall.depth; z += 1) {
    if (world.getBlock(x, hall.padY + hall.style.raise + 2, z) === BlockType.LANTERN) found = true;
  }
  assert.ok(found);
});

function arrivals(builder) {
  const sim = new ResidentSimulation({
    builder,
    collider: new VoxelCollider((x, y, z) => isSolidBlock(world.getBlock(x, y, z)), createShapeQuery(world)),
    groundAt: (x, z) => {
      for (let y = HEIGHT - 1; y >= 0; y -= 1) if (isSolidBlock(world.getBlock(Math.floor(x), y, Math.floor(z)))) return y + 1;
      return null;
    },
    isLoaded: () => true,
  });
  sim.update(1, village.position, 6.5);
  for (let t = 0; t < 120; t += 0.05) sim.update(0.05, village.position, 9);
  const workers = sim.active.filter((agent) => agent.activity === Routine.WORK);
  return { workers: workers.length, arrived: workers.filter((agent) => !agent.walking).length };
}

test('os postes da praça e dos caminhos não atrapalham os moradores a chegar ao trabalho', () => {
  const unlit = { ...plan, lamps: [] };
  const withLamps = arrivals(generator.settlements);
  const without = arrivals({ atlas: generator.settlements.atlas, plan: () => unlit });
  assert.ok(withLamps.workers > 5);
  assert.ok(withLamps.arrived >= without.arrived, `${withLamps.arrived} com postes contra ${without.arrived} sem`);
});
