import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Biome } from '../src/world/biomes.js';
import { SEA_LEVEL } from '../src/world/terrainShape.js';
import { Culture, CULTURES } from '../src/society/cultures.js';
import { Activity, Resource, primaryActivities, resourcesOf } from '../src/society/economy.js';
import { REGION_SIZE, SITE_CELL_SIZE, SITE_MARGIN, regionOf, siteCells } from '../src/society/regions.js';
import { pickWeighted, seededRandom } from '../src/society/seeding.js';
import { POPULATION_RANGES, parseSettlementId } from '../src/society/settlements.js';
import { HABITABILITY, surveySite } from '../src/society/siteSurvey.js';
import { SocietyAtlas } from '../src/society/societyAtlas.js';
import { countBy, stripedLand, uniformLand } from './societyFixtures.js';

const SEED = 1337;

function settlementsAcross(inspector, size = 12) {
  const atlas = new SocietyAtlas(SEED, inspector);
  const all = [];
  for (let rz = -size / 2; rz < size / 2; rz += 1) {
    for (let rx = -size / 2; rx < size / 2; rx += 1) all.push(...atlas.region(rx, rz).settlements);
  }
  return all;
}

test('o mesmo seed e as mesmas chaves geram a mesma sequência; chaves diferentes não', () => {
  const a = seededRandom(SEED, 1, 2, 3);
  const b = seededRandom(SEED, 1, 2, 3);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  assert.notEqual(seededRandom(SEED, 1, 2, 4)(), seededRandom(SEED, 1, 2, 3)());
  assert.notEqual(seededRandom(SEED + 1, 1, 2, 3)(), seededRandom(SEED, 1, 2, 3)());
});

test('a escolha ponderada nunca escolhe peso zero', () => {
  const random = seededRandom(SEED, 9);
  for (let i = 0; i < 200; i += 1) assert.notEqual(pickWeighted(random, { a: 0, b: 1, c: 2 }), 'a');
});

test('cada região de 512 blocos tem quatro células de povoado', () => {
  assert.deepEqual(regionOf(-1, 511), { regionX: -1, regionZ: 0 });
  assert.deepEqual(regionOf(512, -512), { regionX: 1, regionZ: -1 });
  const cells = siteCells(1, -1);
  assert.equal(cells.length, 4);
  assert.deepEqual(cells.map(({ originX, originZ }) => [originX, originZ]), [[512, -512], [768, -512], [512, -256], [768, -256]]);
});

test('povoados ficam dentro da célula, com folga da borda, e nunca no mar', () => {
  const region = { regionX: 2, regionZ: -3 };
  assert.equal(HABITABILITY[Biome.OCEAN], 0);
  assert.equal(surveySite(SEED, uniformLand(Biome.OCEAN, SEA_LEVEL - 4), region, siteCells(2, -3)[0]), null);
  assert.equal(surveySite(SEED, uniformLand(Biome.PLAINS, SEA_LEVEL), region, siteCells(2, -3)[0]), null, 'no nível do mar');
  settlementsAcross(stripedLand(), 8).forEach((settlement) => {
    const cell = siteCells(settlement.regionX, settlement.regionZ)[settlement.cellIndex];
    assert.ok(settlement.position.x >= cell.originX + SITE_MARGIN && settlement.position.x < cell.originX + SITE_CELL_SIZE - SITE_MARGIN);
    assert.ok(settlement.position.z >= cell.originZ + SITE_MARGIN && settlement.position.z < cell.originZ + SITE_CELL_SIZE - SITE_MARGIN);
    assert.notEqual(settlement.biome, Biome.OCEAN);
    assert.ok(settlement.position.y > SEA_LEVEL);
  });
});

test('a população respeita o porte do povoado e o id leva de volta à região', () => {
  const settlements = settlementsAcross(uniformLand(Biome.PLAINS), 6);
  assert.ok(settlements.length > 40);
  settlements.forEach((settlement) => {
    const [min, max] = POPULATION_RANGES[settlement.size];
    assert.ok(settlement.population >= min && settlement.population <= max);
    assert.deepEqual(parseSettlementId(settlement.id), { regionX: settlement.regionX, regionZ: settlement.regionZ, cellIndex: settlement.cellIndex });
  });
  assert.equal(parseSettlementId('x:1'), null);
});

test('culturas seguem tendências de bioma sem proibir nenhuma combinação', () => {
  const forest = countBy(settlementsAcross(uniformLand(Biome.FOREST), 16), 'culture');
  const mountains = countBy(settlementsAcross(uniformLand(Biome.MOUNTAINS), 16), 'culture');
  const top = (counts) => Object.entries(counts).sort(([, a], [, b]) => b - a)[0][0];
  assert.equal(top(forest), Culture.SYLVAN_CIRCLE);
  assert.equal(top(mountains), Culture.DEEP_HOLD);
  assert.ok(Object.keys(forest).length >= 5, 'outras culturas também aparecem na floresta');
  assert.ok((mountains[Culture.DEEP_HOLD] / Object.values(mountains).reduce((a, b) => a + b)) < 0.9);
});

test('a arquitetura vem da cultura e os salões anões são escavados', () => {
  settlementsAcross(uniformLand(Biome.MOUNTAINS), 4).forEach((settlement) => {
    assert.equal(settlement.architecture, CULTURES[settlement.culture].architecture);
  });
  assert.equal(CULTURES[Culture.DEEP_HOLD].architecture, 'carved-halls');
});

test('os recursos do entorno definem as atividades econômicas', () => {
  const resources = resourcesOf([Biome.MOUNTAINS, Biome.MOUNTAINS, Biome.TAIGA, Biome.MOUNTAINS, Biome.TAIGA]);
  assert.equal(resources[Resource.STONE], 3);
  assert.equal(resources[Resource.TIMBER], 2);
  assert.deepEqual(primaryActivities(resources), [Activity.MINING, Activity.HUNTING]);
  assert.deepEqual(primaryActivities(resourcesOf([Biome.FOREST])), [Activity.GATHERING, Activity.HUNTING], 'empate em ordem alfabética');
  settlementsAcross(uniformLand(Biome.PLAINS), 4).forEach((settlement) => {
    assert.ok(settlement.activities.includes(Activity.FARMING) || settlement.activities.includes(Activity.HERDING));
  });
});

test('a geração não depende da ordem em que as regiões são visitadas', () => {
  const inspector = stripedLand();
  const forward = new SocietyAtlas(SEED, inspector);
  const backward = new SocietyAtlas(SEED, inspector);
  const keys = [[0, 0], [1, 0], [-2, 3], [5, -1]];
  keys.forEach(([x, z]) => forward.region(x, z));
  [...keys].reverse().forEach(([x, z]) => backward.region(x, z));
  keys.forEach(([x, z]) => assert.deepEqual(forward.region(x, z), backward.region(x, z)));
  assert.equal(forward.regionAt(REGION_SIZE * 5 + 3, -7), forward.region(5, -1));
});

test('seeds diferentes geram sociedades diferentes', () => {
  const inspector = uniformLand(Biome.PLAINS);
  const a = JSON.stringify(new SocietyAtlas(1, inspector).region(0, 0));
  const b = JSON.stringify(new SocietyAtlas(2, inspector).region(0, 0));
  assert.notEqual(a, b);
});

test('o atlas encontra o povoado mais próximo nas regiões vizinhas', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.PLAINS));
  const nearest = atlas.nearestSettlement(10, 10);
  assert.ok(nearest !== null);
  const all = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([x, z]) => atlas.region(x, z).settlements);
  const best = Math.min(...all.map((s) => Math.hypot(s.position.x - 10, s.position.z - 10)));
  assert.equal(Math.hypot(nearest.position.x - 10, nearest.position.z - 10), best);
  assert.equal(new SocietyAtlas(SEED, uniformLand(Biome.OCEAN, 0)).nearestSettlement(0, 0), null);
});
