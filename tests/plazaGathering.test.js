import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { isSolidBlock } from '../src/world/blockTypes.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { ResidentSimulation, whereabouts } from '../src/npc/residentSimulation.js';
import { Routine } from '../src/npc/schedule.js';
import { isFallenIntoWell, isInWellHazard } from '../src/npc/plazaSafety.js';

const HEIGHT = 96;
const generator = new ChunkGenerator(47, HEIGHT);
const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(village);
const residents = generator.settlements.atlas.residents(village);
const chunks = new Map();
const getBlock = (x, y, z) => {
  const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
  if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
  return y < 0 || y >= HEIGHT ? 0 : chunks.get(key).getBlock(x, y, z);
};
const groundAt = (x, z) => {
  for (let y = HEIGHT - 1; y >= 0; y -= 1) if (isSolidBlock(getBlock(Math.floor(x), y, Math.floor(z)))) return y + 1;
  return null;
};

test('às 18h os pontos de conversa ficam espalhados pela praça, fora da boca do poço', () => {
  const social = residents.map((npc) => whereabouts(plan, npc, 18.6)).filter((spot) => spot.activity === Routine.SOCIAL);
  assert.ok(social.length >= 10);
  social.forEach(({ point }) => assert.equal(isInWellHazard(plan, point.x, point.z), false));
  const cells = new Set(social.map(({ point }) => `${Math.floor(point.x)},${Math.floor(point.z)}`));
  assert.ok(cells.size >= social.length * 0.8, `${cells.size} lugares para ${social.length} moradores`);
});

test('na reunião das 18h em Boldddeep (seed 47) ninguém cai no poço', () => {
  const sim = new ResidentSimulation({
    builder: generator.settlements,
    collider: new VoxelCollider((x, y, z) => isSolidBlock(getBlock(x, y, z))),
    groundAt,
    isLoaded: () => true,
  });
  const player = { position: { x: plan.well.minX + 4.5, y: plan.well.padY + 1, z: plan.well.minZ + 1.5 }, body: { width: 0.6, height: 1.8 } };
  const center = village.position;
  sim.update(1, center, 17.5, [player]);
  let hour = 17.5;
  for (let t = 0; t < 90; t += 0.05) {
    hour += 0.05 / 45;
    sim.update(0.05, center, hour, [player]);
    sim.active.forEach((agent) => assert.equal(isFallenIntoWell(plan, agent.position), false, `${agent.id} caiu no poço às ${hour.toFixed(2)}h`));
  }
  const socializing = sim.active.filter((agent) => agent.activity === Routine.SOCIAL);
  assert.ok(socializing.length > 0);
});
