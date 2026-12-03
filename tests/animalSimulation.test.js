import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { isSolidBlock } from '../src/world/blockTypes.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { ANIMAL_RELEASE_RADIUS, AnimalSimulation } from '../src/animals/animalSimulation.js';
import { HERD_SIZE } from '../src/animals/herds.js';
import { OwnedAnimals } from '../src/animals/ownedAnimals.js';
import { Species } from '../src/animals/species.js';

const generator = new ChunkGenerator(12345, 64);
const chunks = new Map();
const getBlock = (x, y, z) => {
  const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
  if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
  return y < 0 || y >= 64 ? 0 : chunks.get(key).getBlock(x, y, z);
};

function herdingVillage() {
  for (let x = -3; x < 3; x += 1) for (let z = -3; z < 3; z += 1) {
    const found = generator.settlements.atlas.region(x, z).settlements.find((s) => generator.settlements.plan(s).buildings.some((b) => b.kind === 'pen'));
    if (found !== undefined) return found;
  }
  return null;
}

function simulation(owned = new OwnedAnimals()) {
  return new AnimalSimulation({
    builder: generator.settlements,
    owned,
    collider: new VoxelCollider((x, y, z) => isSolidBlock(getBlock(x, y, z))),
    isLoaded: () => true,
    random: () => 0.5,
  });
}

test('chegar a um povoado de pastores traz o rebanho do curral; ir embora o libera', () => {
  const village = herdingVillage();
  assert.notEqual(village, null);
  const sim = simulation();
  const removed = [];
  sim.onAgentRemoved((agent) => removed.push(agent.id));
  sim.update(0.05, village.position);
  assert.ok(sim.active.length >= HERD_SIZE);
  const pen = generator.settlements.plan(village).buildings.find((b) => b.kind === 'pen');
  for (let t = 0; t < 20; t += 0.05) sim.update(0.05, village.position);
  sim.active.forEach(({ position }) => {
    assert.ok(position.x > pen.minX && position.x < pen.minX + pen.width, 'dentro do curral');
    assert.ok(position.z > pen.minZ && position.z < pen.minZ + pen.depth, 'dentro do curral');
  });
  const count = sim.active.length;
  sim.update(1, { x: village.position.x + ANIMAL_RELEASE_RADIUS + 100, z: village.position.z });
  assert.equal(removed.length, count);
});

test('os animais do jogador aparecem quando ele está por perto e não atravessam o jogador', () => {
  const owned = new OwnedAnimals();
  const far = { x: 5000.5, y: 40, z: 5000.5 };
  owned.adopt(Species.SHEEP, far);
  const sim = simulation(owned);
  sim.collider = new VoxelCollider((x, y) => y < 40);
  sim.update(0.05, far);
  assert.equal(sim.active.length, 1);
  const sheep = sim.active[0];
  const player = { position: { ...sheep.position }, body: { width: 0.6, height: 1.8 } };
  for (let t = 0; t < 0.5; t += 0.05) sim.update(0.05, far, [player]);
  assert.ok(Math.hypot(sheep.position.x - player.position.x, sheep.position.z - player.position.z) >= (0.6 + sheep.body.width) / 2 - 1e-3);
});

test('um animal não nasce dentro de um bloco sólido', () => {
  const owned = new OwnedAnimals();
  owned.adopt(Species.COW, { x: 7000.5, y: 40, z: 7000.5 });
  const sim = simulation(owned);
  sim.collider = new VoxelCollider((x, y) => y < 41);
  sim.update(0.05, { x: 7000, z: 7000 });
  assert.equal(sim.active.length, 0);
});
