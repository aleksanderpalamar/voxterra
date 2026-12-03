import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { isSolidBlock } from '../src/world/blockTypes.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { createShapeQuery } from '../src/world/worldQueries.js';
import { ResidentSimulation } from '../src/npc/residentSimulation.js';
import { Presence } from '../src/npc/residentAgent.js';
import { Routine } from '../src/npc/schedule.js';
import { bedAssignments, lyingPose } from '../src/npc/bedtime.js';
import { isBedIntact } from '../src/settlement/residentBeds.js';
import { homeOf } from '../src/npc/places.js';
import { buildingAt } from '../src/npc/routes.js';

const HEIGHT = 96;
const generator = new ChunkGenerator(47, HEIGHT);
const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(village);
const assigned = bedAssignments(plan, generator.settlements.atlas.residents(village));
const chunks = new Map();
const world = {
  contains: (x, y) => y >= 0 && y < HEIGHT,
  getBlock: (x, y, z) => {
    const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
    if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
    return y < 0 || y >= HEIGHT ? 0 : chunks.get(key).getBlock(x, y, z);
  },
};
const getBlock = (x, y, z) => world.getBlock(x, y, z);

function simulation(isBedUsable = (bed) => isBedIntact(getBlock, bed)) {
  return new ResidentSimulation({
    builder: generator.settlements,
    collider: new VoxelCollider((x, y, z) => isSolidBlock(getBlock(x, y, z)), createShapeQuery(world)),
    groundAt: (x, z) => {
      for (let y = HEIGHT - 1; y >= 0; y -= 1) if (isSolidBlock(getBlock(Math.floor(x), y, Math.floor(z)))) return y + 1;
      return null;
    },
    isLoaded: () => true,
    isBedUsable,
  });
}

function run(sim, seconds, hour) {
  for (let t = 0; t < seconds; t += 0.05) sim.update(0.05, village.position, hour);
}

const sleepers = (sim) => sim.active.filter((agent) => agent.activity === Routine.SLEEP);

test('à noite, quem tem cama vai até ela e deita; ninguém divide cama', () => {
  const sim = simulation();
  sim.update(1, village.position, 18);
  run(sim, 150, 23.5);
  const lying = sim.active.filter((agent) => agent.bed !== null);
  assert.ok(lying.length >= 10, `${lying.length} deitados`);
  lying.forEach((agent) => {
    assert.deepEqual(agent.bed, assigned.get(agent.id).bed, `${agent.id} na cama de outro`);
    assert.equal(agent.presence, Presence.ASLEEP, 'para a simulação, dormindo');
    assert.deepEqual(agent.position, { ...lyingPose(agent.bed, agent.body.height).position });
  });
  assert.equal(new Set(lying.map((agent) => agent.bed)).size, lying.length);
  sleepers(sim).filter((agent) => agent.bed === null && !agent.walking).forEach((agent) => {
    assert.equal(buildingAt(plan, agent.position.x, agent.position.z), homeOf(plan, agent.npc), `${agent.id} sem cama fica em casa`);
  });
});

test('recarregar a área durante a noite já mostra os moradores deitados', () => {
  const sim = simulation();
  sim.update(1, village.position, 2);
  const withBed = sleepers(sim).filter((agent) => assigned.has(agent.id));
  assert.ok(withBed.length > 0);
  withBed.forEach((agent) => assert.deepEqual(agent.bed, assigned.get(agent.id).bed));
});

test('cama indisponível (do jogador ou quebrada): o morador fica num ponto seguro da casa, sem flutuar', () => {
  const sim = simulation(() => false);
  sim.update(1, village.position, 2);
  sleepers(sim).forEach((agent) => {
    assert.equal(agent.bed, null);
    assert.equal(agent.presence, Presence.ASLEEP);
    assert.equal(buildingAt(plan, agent.position.x, agent.position.z), homeOf(plan, agent.npc));
    const home = homeOf(plan, agent.npc);
    assert.ok(Math.abs(agent.position.y - (home.padY + home.style.raise + 1)) < 0.05, `${agent.id} de pé no chão: ${agent.position.y}`);
  });
});

test('se a cama some durante o sono, ele levanta ao lado dela e vai para o ponto seguro da casa', () => {
  let usable = true;
  const sim = simulation((bed) => usable && isBedIntact(getBlock, bed));
  sim.update(1, village.position, 2);
  const sleeper = sim.active.find((agent) => agent.bed !== null);
  usable = false;
  run(sim, 30, 2);
  assert.equal(sleeper.bed, null);
  assert.equal(sleeper.walking, false);
  assert.equal(buildingAt(plan, sleeper.position.x, sleeper.position.z), homeOf(plan, sleeper.npc));
});

test('de manhã eles levantam ao lado da cama e voltam à rotina; a guarda da noite não deita', () => {
  const sim = simulation();
  sim.update(1, village.position, 2);
  sim.active.filter((agent) => agent.activity !== Routine.SLEEP).forEach((agent) => assert.equal(agent.bed, null, `${agent.id} de serviço`));
  const sleeper = sim.active.find((agent) => agent.bed !== null);
  const { bedside } = assigned.get(sleeper.id);
  for (let t = 0; t < 1.05 && sleeper.bed !== null; t += 0.05) sim.update(0.05, village.position, 9);
  assert.equal(sleeper.bed, null);
  assert.equal(sleeper.presence, Presence.VISIBLE);
  assert.ok(Math.hypot(sleeper.position.x - bedside.x, sleeper.position.z - bedside.z) < 1.5, 'saiu do lado da cama');
});
