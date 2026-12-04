import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { isSolidBlock } from '../src/world/blockTypes.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { DETAIL_RADIUS, MAX_ACTIVE_RESIDENTS, RELEASE_RADIUS, ResidentSimulation, whereabouts } from '../src/npc/residentSimulation.js';
import { Routine, personalShift } from '../src/npc/schedule.js';
import { PROFESSIONS } from '../src/society/professions.js';
import { buildingAt } from '../src/npc/routes.js';
import { WalkGrid } from '../src/npc/navigation/walkGrid.js';
import { Navigator } from '../src/npc/navigation/navigator.js';

const SEED = 12345;
const HEIGHT = 64;
const generator = new ChunkGenerator(SEED, HEIGHT);
const chunks = new Map();

function chunkOf(x, z) {
  const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
  if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
  return chunks.get(key);
}

const getBlock = (x, y, z) => (y < 0 || y >= HEIGHT ? 0 : chunkOf(x, z).getBlock(x, y, z));

function groundAt(x, z) {
  for (let y = HEIGHT - 1; y >= 0; y -= 1) if (isSolidBlock(getBlock(Math.floor(x), y, Math.floor(z)))) return y + 1;
  return null;
}

function simulation(navigator = undefined) {
  return new ResidentSimulation({
    builder: generator.settlements,
    collider: new VoxelCollider((x, y, z) => isSolidBlock(getBlock(x, y, z))),
    groundAt,
    isLoaded: () => true,
    navigator,
  });
}

function settlementNear() {
  for (let x = -2; x < 2; x += 1) for (let z = -2; z < 2; z += 1) {
    const found = generator.settlements.atlas.region(x, z).settlements.find((s) => generator.settlements.plan(s).buildings.length >= 4);
    if (found !== undefined) return found;
  }
  return null;
}

const village = settlementNear();
const plan = generator.settlements.plan(village);
const residents = generator.settlements.atlas.residents(village);

test('à noite os trabalhadores estão dentro de um prédio do povoado', () => {
  const workers = residents.filter((npc) => npc.profession !== 'guard');
  workers.forEach((npc) => {
    const spot = whereabouts(plan, npc, 2);
    assert.equal(spot.activity, Routine.SLEEP);
    assert.notEqual(buildingAt(plan, spot.point.x, spot.point.z), null, npc.id);
  });
});

test('o destino de cada morador é determinístico e muda com a hora', () => {
  const npc = residents.at(-1);
  assert.deepEqual(whereabouts(plan, npc, 10), whereabouts(plan, npc, 10));
  assert.notDeepEqual(whereabouts(plan, npc, 2).point, whereabouts(plan, npc, 19).point);
});

test('chegar perto do povoado traz os moradores; ir embora os libera', () => {
  const sim = simulation();
  const added = [];
  const removed = [];
  sim.onAgentAdded((agent) => added.push(agent.id));
  sim.onAgentRemoved((agent) => removed.push(agent.id));
  const center = village.position;
  sim.update(0.05, { x: center.x + DETAIL_RADIUS + 20, z: center.z }, 10);
  assert.equal(added.length, 0, 'longe demais para o nível detalhado');
  sim.update(1, { x: center.x, z: center.z }, 10);
  assert.equal(added.length, Math.min(residents.length, MAX_ACTIVE_RESIDENTS));
  assert.ok(new Set(added).size === added.length);
  sim.update(1, { x: center.x + RELEASE_RADIUS + 300, z: center.z }, 10);
  assert.equal(removed.length, added.length);
  assert.equal(sim.active.length, 0);
});

[['sem navegação', () => undefined], ['contornando obstáculos', () => new Navigator(new WalkGrid({ getBlock, isLoaded: () => true }))]].forEach(([label, navigator]) => test(`com o tempo, os moradores caminham até onde a rotina manda (${label})`, () => {
  const sim = simulation(navigator());
  const center = village.position;
  sim.update(1, center, 11);
  const walkers = () => sim.active.filter((agent) => agent.walking).length;
  sim.update(1, center, 12.9);
  assert.ok(walkers() > 0, 'ninguém saiu para o almoço');
  for (let t = 0; t < 60; t += 0.05) sim.update(0.05, center, 12.9);
  const arrived = sim.active.filter((agent) => !agent.walking).length;
  assert.ok(arrived >= sim.active.length * 0.8, `só ${arrived}/${sim.active.length} chegaram`);
}));

function overlapping(a, b) {
  const reach = (a.body.width + b.body.width) / 2;
  return Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) < reach - 1e-3;
}

test('moradores não se atravessam nem atravessam o jogador', () => {
  const sim = simulation();
  const center = village.position;
  sim.update(1, center, 12.5);
  const [first, second] = sim.active.filter((agent) => agent.presence === 'visible');
  second.position = { ...first.position };
  const player = { position: { x: first.position.x + 0.1, y: first.position.y, z: first.position.z }, body: { width: 0.6, height: 1.8 } };
  for (let t = 0; t < 1; t += 0.05) sim.update(0.05, center, 12.5, [player]);
  assert.equal(overlapping(first, second), false);
  assert.equal(overlapping(first, player), false);
  assert.equal(overlapping(second, player), false);
});

test('de dia, cada trabalhador está no prédio do seu ofício, quando o povoado tem um', () => {
  const workplaceOf = (npc) => plan.buildings.find((building) => building.activity !== undefined && building.activity === PROFESSIONS[npc.profession].activity);
  const workers = residents.filter((npc) => workplaceOf(npc) !== undefined);
  assert.ok(workers.length > 0);
  workers.forEach((npc) => {
    const hour = 9.5 + personalShift(npc);
    const spot = whereabouts(plan, npc, hour);
    assert.equal(spot.activity, Routine.WORK);
    assert.equal(buildingAt(plan, spot.point.x, spot.point.z), workplaceOf(npc), npc.id);
  });
});

test('a ronda passa pelo posto de guarda', () => {
  const guard = residents.find((npc) => npc.profession === 'guard');
  const post = plan.buildings.find((building) => building.kind === 'guard-post');
  assert.ok(post !== undefined);
  const stops = Array.from({ length: 48 }, (_, slot) => whereabouts(plan, guard, slot / 2)).filter((spot) => spot.activity === Routine.PATROL);
  assert.ok(stops.some((spot) => buildingAt(plan, spot.point.x, spot.point.z) === post));
});

test('depois de o tempo saltar (sono), os moradores já estão onde a nova hora manda', () => {
  const sim = simulation();
  const center = village.position;
  sim.update(1, center, 22);
  sim.relocate(9);
  sim.active.forEach((agent) => {
    const { activity, point } = whereabouts(agent.plan, agent.npc, 9);
    assert.equal(agent.activity, activity);
    assert.equal(agent.walking, false, agent.id);
    assert.ok(Math.hypot(agent.position.x - point.x, agent.position.z - point.z) < 1e-6, agent.id);
  });
});
