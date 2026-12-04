import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { regionOf } from '../src/society/regions.js';
import { isDryLand } from '../src/world/dryLand.js';
import { PATROL_MARGIN, patrolStops } from '../src/settlement/patrolRoute.js';
import { planRoute } from '../src/npc/routes.js';
import { whereabouts } from '../src/npc/residentSimulation.js';
import { Place } from '../src/npc/schedule.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { WalkGrid } from '../src/npc/navigation/walkGrid.js';
import { Navigator } from '../src/npc/navigation/navigator.js';
import { Passage } from '../src/npc/navigation/passage.js';

const BOUNDS = Object.freeze({ minX: 0, minZ: 0, maxX: 20, maxZ: 20 });
const HUB = Object.freeze({ x: 10.5, z: 10.5 });
const seaEastOf = (limit) => (x) => x <= limit;

function sampledLeg(from, to, step = 0.25) {
  const length = Math.hypot(to.x - from.x, to.z - from.z);
  const count = Math.max(1, Math.ceil(length / step));
  return Array.from({ length: count + 1 }, (_, i) => ({ x: from.x + ((to.x - from.x) * i) / count, z: from.z + ((to.z - from.z) * i) / count }));
}

test('sem água por perto, a ronda passa pelos quatro cantos, um pouco fora do povoado', () => {
  const stops = patrolStops({ bounds: BOUNDS, hub: HUB, buildings: [] }, () => true);
  assert.deepEqual(stops.map(({ x, z }) => [x, z]), [
    [-PATROL_MARGIN, -PATROL_MARGIN], [20 + PATROL_MARGIN, -PATROL_MARGIN], [20 + PATROL_MARGIN, 20 + PATROL_MARGIN], [-PATROL_MARGIN, 20 + PATROL_MARGIN],
  ]);
});

test('um canto no mar recua em direção ao poço até a terra firme, e o caminho do centro até ele é seco', () => {
  const isDry = (x, z) => seaEastOf(15)(x, z);
  const stops = patrolStops({ bounds: BOUNDS, hub: HUB, buildings: [] }, isDry);
  assert.equal(stops.length, 4);
  stops.forEach((stop) => {
    assert.ok(isDry(stop.x, stop.z), `ponto ${stop.x},${stop.z} na água`);
    sampledLeg(HUB, { x: stop.x + 0.5, z: stop.z + 0.5 }).forEach((p) => assert.ok(isDry(Math.floor(p.x), Math.floor(p.z))));
  });
  assert.ok(stops[1].x <= 15 && stops[2].x <= 15);
});

test('um canto sem terra firme no caminho fica fora da ronda', () => {
  const isDry = (x, z) => !(x > 11 && z < 9);
  const stops = patrolStops({ bounds: BOUNDS, hub: HUB, buildings: [] }, isDry);
  assert.ok(stops.every(({ x, z }) => isDry(x, z)));
  assert.ok(stops.length >= 3);
});

test('o ponto da ronda nunca fica dentro de uma construção', () => {
  const hut = { minX: 17, minZ: 17, width: 6, depth: 6 };
  const stops = patrolStops({ bounds: BOUNDS, hub: HUB, buildings: [hut] }, (x) => x <= 21);
  stops.forEach(({ x, z }) => assert.ok(!(x >= hut.minX - 1 && x < hut.minX + hut.width + 1 && z >= hut.minZ - 1 && z < hut.minZ + hut.depth + 1)));
});

test('de um ponto da ronda ao outro o guarda passa pelo meio do povoado', () => {
  const generator = new ChunkGenerator(47, 96);
  const village = villageNamed(generator, 'Kadukar', -949, -95);
  const plan = generator.settlements.plan(village);
  const [first, second] = plan.patrol;
  const target = { x: second.x + 0.5, z: second.z + 0.5, y: null, building: null, via: plan.patrolHub };
  const route = planRoute(plan, { x: first.x + 0.5, z: first.z + 0.5 }, target);
  assert.ok(route.some((p) => p === plan.patrolHub), 'passa pelo centro');
  assert.equal(route.at(-1), target);
});

function villageNamed(generator, name, x, z) {
  const { regionX, regionZ } = regionOf(x, z);
  return generator.settlements.atlas.region(regionX, regionZ).settlements.find((s) => s.name === name);
}

test('em Kadukar, à beira-mar, os guardas fazem a ronda inteira sem pisar na água', () => {
  const generator = new ChunkGenerator(47, 96);
  const village = villageNamed(generator, 'Kadukar', -949, -95);
  assert.ok(village, 'Kadukar existe na semente 47');
  const plan = generator.settlements.plan(village);
  const dry = (p) => isDryLand(generator.columnAt(Math.floor(p.x), Math.floor(p.z)));
  const guards = generator.settlements.atlas.residents(village).filter((npc) => npc.profession === 'guard');
  assert.ok(guards.length > 0);
  guards.forEach((guard) => {
    let position = null;
    for (let slot = 0; slot < 48; slot += 1) {
      const { place, point } = whereabouts(plan, guard, slot / 2);
      if (place !== Place.PERIMETER) continue;
      assert.ok(dry(point), `${guard.id} às ${slot / 2}h vai para ${point.x},${point.z}, na água`);
      if (position !== null) {
        let previous = position;
        planRoute(plan, position, point).forEach((waypoint) => {
          sampledLeg(previous, waypoint).forEach((p) => assert.ok(dry(p), `${guard.id} atravessa água em ${p.x.toFixed(1)},${p.z.toFixed(1)}`));
          previous = waypoint;
        });
      }
      position = point;
    }
  });
});

test('em Nynomere e Thiawyvale, a volta da ronda até o posto da guarda também fica longe da água', () => {
  const generator = new ChunkGenerator(47, 96);
  const dry = (p) => isDryLand(generator.columnAt(Math.floor(p.x), Math.floor(p.z)));
  [['Nynomere', 1887, -714], ['Thiawyvale', -1398, 1686]].forEach(([name, x, z]) => {
    const village = villageNamed(generator, name, x, z);
    const plan = generator.settlements.plan(village);
    const guard = generator.settlements.atlas.residents(village).find((npc) => npc.profession === 'guard');
    const post = Array.from({ length: 48 }, (_, slot) => whereabouts(plan, guard, slot / 2).point).find((point) => point.building !== null && point.via !== undefined);
    assert.ok(post, `${name} tem posto na ronda`);
    plan.patrol.forEach((stop) => {
      const from = { x: stop.x + 0.5, z: stop.z + 0.5 };
      let previous = from;
      planRoute(plan, from, post).forEach((waypoint) => {
        sampledLeg(previous, waypoint).forEach((p) => assert.ok(dry(p), `${name}: ${p.x.toFixed(1)},${p.z.toFixed(1)}`));
        previous = waypoint;
      });
    });
  });
});

function generatedGrid(generator) {
  const chunks = new Map();
  const chunkOf = (x, z) => {
    const key = `${chunkCoordinate(x)},${chunkCoordinate(z)}`;
    if (!chunks.has(key)) chunks.set(key, generator.generate(chunkCoordinate(x), chunkCoordinate(z)));
    return chunks.get(key);
  };
  return new WalkGrid({ getBlock: (x, y, z) => (y < 0 || y >= 96 ? 0 : chunkOf(x, z).getBlock(x, y, z)), isLoaded: () => true });
}

function buildingCrossed(plan, from, route) {
  let previous = from;
  for (const waypoint of route) {
    for (const { x, z } of sampledLeg(previous, waypoint, 0.1)) {
      const hit = plan.buildings.find((b) => x >= b.minX && x < b.minX + b.width && z >= b.minZ && z < b.minZ + b.depth);
      if (hit !== undefined) return `${hit.kind} em ${x.toFixed(1)},${z.toFixed(1)}`;
    }
    previous = waypoint;
  }
  return null;
}

test('em Boldddeep a ronda vai até os cantos e contorna as construções no caminho em vez de atravessá-las', () => {
  const generator = new ChunkGenerator(47, 96);
  const plan = generator.settlements.plan(villageNamed(generator, 'Boldddeep', -85, -131));
  const northwest = plan.patrol.find(({ x, z }) => x < plan.patrolHub.x && z < plan.patrolHub.z);
  assert.deepEqual([northwest.x, northwest.z], [plan.bounds.minX - PATROL_MARGIN, plan.bounds.minZ - PATROL_MARGIN]);
  const grid = generatedGrid(generator);
  const navigator = new Navigator(grid);
  const hub = plan.patrolHub;
  const from = { ...hub, y: grid.surfaceNear(Math.floor(hub.x), Math.floor(hub.z), generator.columnAt(Math.floor(hub.x), Math.floor(hub.z)).surfaceY + 1) };
  const targets = plan.patrol.map(({ x, z }) => ({ x: x + 0.5, z: z + 0.5, y: null, building: null }));
  assert.ok(targets.some((target) => buildingCrossed(plan, from, [target]) !== null), 'em linha reta algum trecho atravessaria uma construção');
  targets.forEach((target) => {
    const { passage, route } = navigator.refine(from, [target]);
    assert.equal(passage, Passage.OPEN);
    assert.equal(buildingCrossed(plan, from, route), null);
    assert.ok(Math.hypot(route.at(-1).x - target.x, route.at(-1).z - target.z) <= 2.5, 'chega ao canto');
  });
});
