import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { WalkGrid } from '../src/npc/navigation/walkGrid.js';
import { Navigator } from '../src/npc/navigation/navigator.js';
import { findPath } from '../src/npc/navigation/pathSearch.js';
import { Passage } from '../src/npc/navigation/passage.js';
import { createFlatWorld } from './helpers.js';

const FEET = 5;

function setup(cells = [], block = BlockType.STONE) {
  const world = createFlatWorld({ groundY: FEET - 1 });
  cells.forEach(([x, y, z]) => world.setBlock(x, y, z, block));
  const grid = new WalkGrid({ getBlock: (x, y, z) => world.getBlock(x, y, z), isLoaded: (x, z) => x >= 0 && z >= 0 && x < 16 && z < 16 });
  return { world, grid, navigator: new Navigator(grid) };
}

const wallAtX = (x, fromZ, toZ, height = 2) => {
  const cells = [];
  for (let z = fromZ; z <= toZ; z += 1) for (let y = FEET; y < FEET + height; y += 1) cells.push([x, y, z]);
  return cells;
};

function walk(grid, from, route) {
  const points = [from, ...route];
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1) || 1;
    for (let s = 0; s <= n; s += 1) {
      const x = Math.floor(a.x + ((b.x - a.x) * s) / n);
      const z = Math.floor(a.z + ((b.z - a.z) * s) / n);
      assert.notEqual(grid.standAt(x, z, FEET), null, `pisa em ${x},${z}`);
    }
  }
}

test('sem obstáculo o trajeto fica como estava', () => {
  const { navigator } = setup();
  const target = { x: 12.5, z: 3.5, y: null };
  assert.deepEqual(navigator.refine({ x: 2.5, y: FEET, z: 3.5 }, [target]), { passage: Passage.OPEN, route: [target] });
});

test('uma parede no caminho é contornada pela ponta, sem atravessá-la', () => {
  const { grid, navigator } = setup(wallAtX(7, 0, 9));
  const target = { x: 12.5, z: 3.5, y: null };
  const { passage, route } = navigator.refine({ x: 2.5, y: FEET, z: 3.5 }, [target]);
  assert.equal(passage, Passage.OPEN);
  assert.ok(route.length > 1, 'ganhou quinas');
  assert.equal(route.at(-1), target);
  assert.ok(route.some(({ z }) => z >= 10), 'passa além da ponta da parede');
  walk(grid, { x: 2.5, y: FEET, z: 3.5 }, route);
});

test('um rio no caminho é contornado e o morador não entra na água', () => {
  const water = [];
  for (let z = 0; z <= 11; z += 1) water.push([7, FEET - 1, z], [8, FEET - 1, z]);
  const { grid, navigator } = setup(water, BlockType.WATER);
  const { route } = navigator.refine({ x: 2.5, y: FEET, z: 3.5 }, [{ x: 12.5, z: 3.5, y: null }]);
  walk(grid, { x: 2.5, y: FEET, z: 3.5 }, route);
});

test('um tronco de árvore no meio do caminho é contornado', () => {
  const { grid, navigator } = setup([[7, FEET, 3], [7, FEET + 1, 3], [7, FEET + 2, 3]], BlockType.OAK_LOG);
  const { route } = navigator.refine({ x: 2.5, y: FEET, z: 3.5 }, [{ x: 12.5, z: 3.5, y: null }]);
  assert.ok(route.length > 1);
  walk(grid, { x: 2.5, y: FEET, z: 3.5 }, route);
});

test('um degrau de um bloco é subido, mas um muro de dois blocos não', () => {
  const { grid } = setup([[6, FEET, 3], [9, FEET, 3], [9, FEET + 1, 3]]);
  assert.equal(grid.standAt(6, 3, FEET), FEET + 1);
  assert.equal(grid.standAt(9, 3, FEET), null);
});

test('sem passagem nenhuma, o trecho é dado como bloqueado e não vira uma reta pela parede', () => {
  const { navigator } = setup(wallAtX(7, 0, 15));
  const target = { x: 12.5, z: 3.5, y: null };
  assert.deepEqual(navigator.refine({ x: 2.5, y: FEET, z: 3.5 }, [target]), { passage: Passage.BLOCKED, route: [] });
});

function trench({ length = 6, ramp = false } = {}) {
  const cells = [];
  for (let x = 2; x < 2 + length; x += 1) for (let y = FEET - 2; y < FEET; y += 1) cells.push([x, y, 7]);
  if (ramp) cells.push([2 + length, FEET - 1, 7]);
  return cells;
}

function dug(world, cells) {
  cells.forEach(([x, y, z]) => world.setBlock(x, y, z, BlockType.AIR));
}

test('numa valeta de dois blocos com rampa numa ponta, a saída é pela rampa', () => {
  const { world, grid, navigator } = setup();
  dug(world, trench({ ramp: true }));
  const from = { x: 3.5, y: FEET - 2, z: 7.5 };
  const target = { x: 3.5, z: 11.5, y: null };
  const { passage, route } = navigator.refine(from, [target]);
  assert.equal(passage, Passage.OPEN);
  assert.ok(route.some(({ x }) => x >= 8), 'sobe pela rampa na ponta leste');
  assert.equal(grid.standAt(8, 7, FEET - 2), FEET - 1, 'a rampa é um degrau de um bloco');
});

test('numa valeta de dois blocos sem rampa, não há saída e o trecho é bloqueado', () => {
  const { world, navigator } = setup();
  dug(world, trench());
  const { passage, route } = navigator.refine({ x: 3.5, y: FEET - 2, z: 7.5 }, [{ x: 3.5, z: 11.5, y: null }]);
  assert.equal(passage, Passage.BLOCKED);
  assert.deepEqual(route, []);
});

test('fora da área carregada, o trajeto segue sem verificação', () => {
  const { navigator } = setup();
  const target = { x: 40.5, z: 3.5, y: null };
  assert.deepEqual(navigator.refine({ x: 2.5, y: FEET, z: 3.5 }, [target]), { passage: Passage.UNCHECKED, route: [target] });
});

test('a busca respeita o limite de células e desiste', () => {
  const open = ({ x, y, z }) => [{ x: x + 1, y, z }, { x, y, z: z + 1 }];
  assert.equal(findPath({ x: 0, y: 0, z: 0 }, { x: -5, y: 0, z: 0 }, open, 50), null);
});
