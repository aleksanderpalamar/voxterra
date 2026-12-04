import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { isSolidBlock } from '../src/world/blockTypes.js';
import { shapeOf } from '../src/world/blockShapes.js';
import { regionOf } from '../src/society/regions.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { ResidentSimulation } from '../src/npc/residentSimulation.js';
import { WalkGrid } from '../src/npc/navigation/walkGrid.js';
import { Navigator } from '../src/npc/navigation/navigator.js';
import { Passage, firstReachable, outcome } from '../src/npc/navigation/passage.js';
import { placeCandidates, placePoint } from '../src/npc/places.js';
import { Place } from '../src/npc/schedule.js';
import { planRoute } from '../src/npc/routes.js';
import { MAX_ENTRANCE_LENGTH, doorstep } from '../src/settlement/settlementPaths.js';

const generator = new ChunkGenerator(47, 96);
const chunks = new Map();
const chunkOf = (x, z) => {
  const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
  if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
  return chunks.get(key);
};
const getBlock = (x, y, z) => (y < 0 ? 3 : y >= 96 ? 0 : chunkOf(x, z).getBlock(x, y, z));
const groundAt = (x, z) => {
  for (let y = 95; y >= 0; y -= 1) if (isSolidBlock(getBlock(Math.floor(x), y, Math.floor(z)))) return y + 1;
  return null;
};
const { regionX, regionZ } = regionOf(-1198, -1457);
const kathhelm = generator.settlements.atlas.region(regionX, regionZ).settlements.find((s) => s.name === 'Kathhelm');
const plan = generator.settlements.plan(kathhelm);
const hall = plan.buildings.find((b) => b.kind === 'hall');
const grid = new WalkGrid({ getBlock, isLoaded: () => true });
const insideHall = ({ x, z }) => x >= hall.minX && x < hall.minX + hall.width && z >= hall.minZ && z < hall.minZ + hall.depth;

test('em Kathhelm, a valeta de entrada do salão termina na parede da casa vizinha, antes de chegar ao nível do terreno', () => {
  const trench = plan.entrances.filter((cell) => cell.padY === hall.padY && cell.z === doorstep(hall)[1] && cell.x <= doorstep(hall)[0] && cell.x > doorstep(hall)[0] - MAX_ENTRANCE_LENGTH);
  assert.ok(trench.length > 0 && trench.length < MAX_ENTRANCE_LENGTH);
  const westmost = Math.min(...trench.map((cell) => cell.x));
  const neighbour = plan.buildings.find((b) => westmost - 1 >= b.minX && westmost - 1 < b.minX + b.width && trench[0].z >= b.minZ && trench[0].z < b.minZ + b.depth);
  assert.ok(neighbour, 'uma construção fecha a ponta da valeta');
});

test('do salão de Kathhelm até a praça não há passagem pelos blocos reais, e o navegador diz isso em vez de mandar uma reta', () => {
  const start = { x: hall.minX + 2.5, y: hall.padY + 1, z: hall.minZ + 3.5 };
  const target = placePoint(plan, { id: 'x', index: 0, species: 'dwarf' }, Place.PLAZA, 12.5);
  const result = new Navigator(grid).refine(start, planRoute(plan, start, target));
  assert.equal(result.passage, Passage.BLOCKED);
});

test('em Kathhelm às 18h, quem está preso no salão espera lá dentro em vez de ir à praça; ninguém é teletransportado', () => {
  const sim = new ResidentSimulation({
    builder: generator.settlements,
    collider: new VoxelCollider((x, y, z) => isSolidBlock(getBlock(x, y, z)), (x, y, z) => shapeOf(getBlock(x, y, z))),
    groundAt,
    isLoaded: () => true,
    navigator: new Navigator(grid),
  });
  const center = kathhelm.position;
  sim.update(1, center, 16.5);
  sim.update(1, center, 18.3);
  const trapped = sim.active.filter((agent) => agent.settlementId === kathhelm.id && insideHall(agent.position) && agent.waiting);
  assert.deepEqual(trapped.map((agent) => agent.npc.profession).sort(), ['guard', 'leader']);
  let jumps = 0;
  const last = new Map(sim.active.map((agent) => [agent, { ...agent.position }]));
  for (let t = 0; t < 30; t += 0.05) {
    sim.update(0.05, center, 18.3);
    sim.active.forEach((agent) => {
      const previous = last.get(agent);
      if (previous && agent.bed === null && Math.hypot(agent.position.x - previous.x, agent.position.z - previous.z) > 1) jumps += 1;
      last.set(agent, { ...agent.position });
    });
  }
  assert.equal(jumps, 0);
  trapped.forEach((agent) => assert.ok(insideHall(agent.position), `${agent.id} saiu do salão sem passagem`));
});

test('a ronda oferece os outros pontos como alternativa, começando pelo ponto da hora', () => {
  const guard = generator.settlements.atlas.residents(kathhelm).find((npc) => npc.profession === 'guard');
  const candidates = placeCandidates(plan, guard, Place.PERIMETER, 9);
  assert.equal(candidates.length, plan.patrol.length + 1);
  assert.deepEqual(candidates[0], placePoint(plan, guard, Place.PERIMETER, 9));
  assert.equal(new Set(candidates.map(({ x, z }) => `${x},${z}`)).size, candidates.length);
});

test('o primeiro ponto alcançável é escolhido; se nenhum for, não há escolha', () => {
  const routes = { a: outcome(Passage.BLOCKED, []), b: outcome(Passage.OPEN, ['rota-b']), c: outcome(Passage.OPEN, ['rota-c']) };
  assert.deepEqual(firstReachable(['a', 'b', 'c'], (target) => routes[target]), { target: 'b', route: ['rota-b'] });
  assert.equal(firstReachable(['a'], (target) => routes[target]), null);
});
