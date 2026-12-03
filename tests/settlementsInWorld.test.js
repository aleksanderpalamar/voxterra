import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { CHUNK_SIZE, chunkCoordinate } from '../src/world/chunkLayout.js';
import { Side, doorCell } from '../src/settlement/buildingShape.js';
import { furnitureOf, isFurnished } from '../src/settlement/furniture.js';
import { cropsOf } from '../src/settlement/crops.js';
import { isBedBlock } from '../src/world/beds.js';
import { whereabouts } from '../src/npc/residentSimulation.js';
import { SITE_CELL_SIZE, SITE_MARGIN, siteCells } from '../src/society/regions.js';

const SEED = 12345;
const HEIGHT = 64;
const NATURAL_FLORA = new Set([BlockType.OAK_LEAVES, BlockType.SPRUCE_LEAVES, BlockType.ACACIA_LEAVES, BlockType.JUNGLE_LEAVES, BlockType.CACTUS]);

function settlementsNear(generator, regions = 2) {
  const all = [];
  for (let x = -regions; x < regions; x += 1) for (let z = -regions; z < regions; z += 1) all.push(...generator.settlements.atlas.region(x, z).settlements);
  return all;
}

function chunkWorld(generator, bounds, order = (list) => list) {
  const chunks = new Map();
  const keys = [];
  for (let cx = chunkCoordinate(bounds.minX - 6); cx <= chunkCoordinate(bounds.maxX + 6); cx += 1) {
    for (let cz = chunkCoordinate(bounds.minZ - 6); cz <= chunkCoordinate(bounds.maxZ + 6); cz += 1) keys.push([cx, cz]);
  }
  order(keys).forEach(([cx, cz]) => chunks.set(`${cx},${cz}`, generator.generate(cx, cz)));
  return {
    chunks,
    getBlock: (x, y, z) => chunks.get(`${chunkCoordinate(x)},${chunkCoordinate(z)}`).getBlock(x, y, z),
  };
}

const generator = new ChunkGenerator(SEED, HEIGHT);
const settlements = settlementsNear(generator).filter((settlement) => generator.settlements.plan(settlement).buildings.length >= 3);
const sample = settlements.slice(0, 3);

test('há povoados construídos perto da origem', () => {
  assert.ok(settlements.length >= 3);
});

test('os prédios do povoado não se sobrepõem e ficam dentro da célula', () => {
  settlements.forEach((settlement) => {
    const plan = generator.settlements.plan(settlement);
    const cell = siteCells(settlement.regionX, settlement.regionZ)[settlement.cellIndex];
    assert.ok(plan.bounds.minX >= cell.originX && plan.bounds.maxX < cell.originX + SITE_CELL_SIZE);
    assert.ok(plan.bounds.minZ >= cell.originZ && plan.bounds.maxZ < cell.originZ + SITE_CELL_SIZE);
    const rects = [...plan.buildings, { ...plan.well, width: 3, depth: 3 }];
    rects.forEach((a, i) => rects.slice(i + 1).forEach((b) => {
      const apart = a.minX + a.width <= b.minX || b.minX + b.width <= a.minX || a.minZ + a.depth <= b.minZ || b.minZ + b.depth <= a.minZ;
      assert.ok(apart, `${settlement.id}: prédios sobrepostos`);
    }));
    assert.ok(SITE_MARGIN > 0);
  });
});

test('cada prédio aparece no mundo com paredes, porta aberta e entrada livre', () => {
  sample.forEach((settlement) => {
    const plan = generator.settlements.plan(settlement);
    const world = chunkWorld(generator, plan.bounds);
    plan.buildings.forEach((building) => {
      const floorY = building.padY + building.style.raise;
      assert.equal(world.getBlock(building.minX, floorY + 1, building.minZ), building.style.corner);
      const door = doorCell(building);
      const doorX = building.minX + door.lx;
      const doorZ = building.minZ + door.lz;
      assert.equal(world.getBlock(doorX, floorY + 1, doorZ), BlockType.AIR);
      assert.equal(world.getBlock(doorX, floorY + 2, doorZ), BlockType.AIR);
      if (building.style.raise > 0) return;
      const step = { [Side.NORTH]: [0, -1], [Side.SOUTH]: [0, 1], [Side.WEST]: [-1, 0], [Side.EAST]: [1, 0] }[building.door];
      assert.equal(world.getBlock(doorX + step[0], floorY + 1, doorZ + step[1]), BlockType.AIR, 'nada bloqueia a porta por fora');
    });
    assert.equal(world.getBlock(plan.well.minX + 1, plan.well.padY, plan.well.minZ + 1), BlockType.WATER);
  });
});

test('não nascem árvores nem cactos dentro do povoado', () => {
  sample.forEach((settlement) => {
    const { bounds } = generator.settlements.plan(settlement);
    const world = chunkWorld(generator, bounds);
    for (let x = bounds.minX; x <= bounds.maxX; x += 1) {
      for (let z = bounds.minZ; z <= bounds.maxZ; z += 1) {
        for (let y = 0; y < HEIGHT; y += 1) assert.ok(!NATURAL_FLORA.has(world.getBlock(x, y, z)), `flora em ${x},${y},${z}`);
      }
    }
  });
});

test('o povoado sai igual em qualquer ordem de geração dos chunks', () => {
  const [settlement] = sample;
  const bounds = generator.settlements.plan(settlement).bounds;
  const forward = chunkWorld(new ChunkGenerator(SEED, HEIGHT), bounds);
  const backward = chunkWorld(new ChunkGenerator(SEED, HEIGHT), bounds, (list) => [...list].reverse());
  forward.chunks.forEach((chunk, key) => assert.deepEqual(chunk.blocks, backward.chunks.get(key).blocks, key));
  assert.ok(forward.chunks.size >= 4);
  assert.equal(CHUNK_SIZE, 16);
});

test('as casas aparecem mobiliadas no mundo', () => {
  const settlement = sample[0];
  const plan = generator.settlements.plan(settlement);
  const { getBlock } = chunkWorld(generator, plan.bounds);
  const house = plan.buildings.find((building) => building.kind === 'house');
  const floorY = house.padY + house.style.raise + 1;
  const placed = furnitureOf(house).map(({ lx, lz }) => getBlock(house.minX + lx, floorY, house.minZ + lz));
  assert.deepEqual(placed, furnitureOf(house).map(({ block }) => block));
  assert.ok(placed.some(isBedBlock));
});

test('os moradores nunca têm um móvel como destino dentro de casa', () => {
  const plan = generator.settlements.plan(sample[0]);
  const residents = generator.settlements.atlas.residents(sample[0]);
  residents.forEach((npc) => [2, 9.5, 14].forEach((hour) => {
    const { point } = whereabouts(plan, npc, hour);
    if (point.building === null) return;
    assert.equal(isFurnished(point.building, Math.floor(point.x) - point.building.minX, Math.floor(point.z) - point.building.minZ), false, npc.id);
  }));
});

test('a lavoura aparece no mundo com trigo plantado sobre terra arada', () => {
  const farming = settlements.find((candidate) => generator.settlements.plan(candidate).buildings.some((building) => building.kind === 'field'));
  assert.ok(farming !== undefined, 'nenhum povoado com lavoura por perto');
  const plan = generator.settlements.plan(farming);
  const { getBlock } = chunkWorld(generator, plan.bounds);
  const field = plan.buildings.find((building) => building.kind === 'field');
  const floorY = field.padY + field.style.raise;
  cropsOf(field).forEach(({ lx, lz }) => {
    assert.equal(getBlock(field.minX + lx, floorY + 1, field.minZ + lz), BlockType.WHEAT);
    assert.equal(getBlock(field.minX + lx, floorY, field.minZ + lz), BlockType.FARMLAND);
  });
});
