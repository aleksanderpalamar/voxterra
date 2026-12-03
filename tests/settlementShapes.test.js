import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Architecture } from '../src/society/cultures.js';
import { BlockType } from '../src/world/blockTypes.js';
import { ARCHITECTURE_STYLES, BuildingKind, styleFor } from '../src/settlement/architectureStyles.js';
import { Activity } from '../src/society/economy.js';
import { Side, buildingBlockAt, buildingTop, doorCell, roofLayers, wellBlockAt } from '../src/settlement/buildingShape.js';
import { buildingRoster } from '../src/settlement/settlementLayout.js';

function building(architecture, door = Side.SOUTH, kind = BuildingKind.HOUSE) {
  const style = styleFor(ARCHITECTURE_STYLES[architecture], kind);
  const [width, depth] = style.sizes[kind];
  return { kind, style, width, depth, door, minX: 0, minZ: 0, padY: 30 };
}

test('cada arquitetura tem um estilo completo', () => {
  Object.values(Architecture).forEach((architecture) => {
    const style = ARCHITECTURE_STYLES[architecture];
    ['wall', 'corner', 'floor', 'roof', 'foundation', 'path'].forEach((key) => assert.ok(Number.isInteger(style[key]), `${architecture}.${key}`));
    Object.values(BuildingKind).forEach((kind) => assert.ok(style.sizes[kind][0] <= 9 && style.sizes[kind][1] <= 9));
  });
});

test('a casa de madeira tem piso, paredes com cantos de tora, porta, janelas e telhado de palha', () => {
  const house = building(Architecture.TIMBER_HOUSES);
  const door = doorCell(house);
  assert.deepEqual(door, { lx: 2, lz: 4 });
  assert.equal(buildingBlockAt(house, 2, 0, 2), BlockType.PLANKS);
  assert.equal(buildingBlockAt(house, 0, 1, 0), BlockType.OAK_WOOD);
  assert.equal(buildingBlockAt(house, 1, 1, 0), BlockType.PLANKS);
  assert.equal(buildingBlockAt(house, 2, 2, 2), BlockType.AIR, 'interior vazio');
  assert.equal(buildingBlockAt(house, 2, 1, 4), BlockType.AIR, 'porta');
  assert.equal(buildingBlockAt(house, 2, 2, 4), BlockType.AIR, 'porta com dois de altura');
  assert.equal(buildingBlockAt(house, 2, 3, 4), BlockType.PLANKS, 'verga');
  assert.equal(buildingBlockAt(house, 0, 2, 2), BlockType.AIR, 'janela');
  assert.equal(buildingBlockAt(house, 2, 4, 2), BlockType.THATCH);
  assert.equal(buildingBlockAt(house, 0, 5, 0), BlockType.AIR, 'telhado em degraus');
  assert.equal(buildingBlockAt(house, 2, 6, 2), BlockType.THATCH, 'cumeeira');
  assert.equal(roofLayers(house), 3);
  assert.equal(buildingBlockAt(house, 2, buildingTop(house) + 1, 2), BlockType.AIR, 'limpa acima do telhado');
});

test('o salão escavado mantém a rocha acima do teto', () => {
  const hall = building(Architecture.CARVED_HALLS, Side.WEST, BuildingKind.HALL);
  assert.equal(buildingBlockAt(hall, 4, 4, 3), BlockType.STONE, 'teto de pedra');
  assert.equal(buildingBlockAt(hall, 4, 5, 3), null, 'a montanha continua por cima');
  assert.equal(buildingBlockAt(hall, 0, 1, 3), BlockType.AIR, 'porta a oeste');
  assert.equal(buildingBlockAt(hall, 0, 1, 1), BlockType.COBBLESTONE);
});

test('a tenda é um cone oco de couro com uma abertura', () => {
  const tent = building(Architecture.HIDE_TENTS);
  assert.equal(buildingBlockAt(tent, 0, 1, 0), BlockType.HIDE);
  assert.equal(buildingBlockAt(tent, 2, 1, 4), BlockType.AIR, 'entrada');
  assert.equal(buildingBlockAt(tent, 2, 2, 4), BlockType.AIR, 'altura da entrada');
  assert.equal(buildingBlockAt(tent, 2, 2, 2), BlockType.AIR, 'interior');
  assert.equal(buildingBlockAt(tent, 1, 3, 1), BlockType.HIDE);
  assert.equal(buildingBlockAt(tent, 2, 4, 2), BlockType.HIDE, 'topo');
});

test('a casa sobre palafitas fica acima do chão, apoiada nos cantos', () => {
  const stilt = building(Architecture.STILT_HOUSES);
  assert.equal(buildingBlockAt(stilt, 0, 0, 0), null, 'o chão fica');
  assert.equal(buildingBlockAt(stilt, 0, 1, 0), BlockType.OAK_WOOD, 'palafita');
  assert.equal(buildingBlockAt(stilt, 2, 1, 2), BlockType.AIR, 'vão embaixo');
  assert.equal(buildingBlockAt(stilt, 2, 2, 2), BlockType.PLANKS, 'piso elevado');
});

test('o poço tem água cercada por pedra', () => {
  assert.equal(wellBlockAt(1, 0, 1), BlockType.WATER);
  assert.equal(wellBlockAt(1, -1, 1), BlockType.WATER);
  assert.equal(wellBlockAt(0, 1, 1), BlockType.COBBLESTONE);
  assert.equal(wellBlockAt(1, 1, 1), BlockType.AIR);
});

test('cada família de dois tem uma casa; o líder mora no salão e há santuário com sacerdote', () => {
  const roster = buildingRoster({ population: 13, activities: [] });
  assert.equal(roster[0].kind, BuildingKind.HALL);
  assert.equal(roster.filter((entry) => entry.kind === BuildingKind.SHRINE).length, 1);
  assert.equal(roster.filter((entry) => entry.kind === BuildingKind.HOUSE).length, 6);
  assert.equal(buildingRoster({ population: 8, activities: [] }).some((entry) => entry.kind === BuildingKind.SHRINE), false);
});

test('cada ofício do povoado ganha seu lugar de trabalho, e há um posto de guarda', () => {
  const roster = buildingRoster({ population: 13, activities: [Activity.FARMING, Activity.HERDING, Activity.CRAFTING, Activity.TRADE, Activity.FISHING] });
  const work = roster.filter((entry) => entry.activity !== undefined).map(({ kind, activity }) => [activity, kind]);
  assert.deepEqual(work, [
    [Activity.FARMING, BuildingKind.BARN],
    [Activity.HERDING, BuildingKind.PEN],
    [Activity.CRAFTING, BuildingKind.WORKSHOP],
    [Activity.TRADE, BuildingKind.SHOP],
    [Activity.FISHING, BuildingKind.SHED],
  ]);
  assert.equal(roster.filter((entry) => entry.kind === BuildingKind.GUARD_POST).length, 1);
  assert.ok(roster.findIndex((entry) => entry.kind === BuildingKind.HOUSE) > roster.findIndex((entry) => entry.kind === BuildingKind.SHED));
});

test('o curral é uma cerca baixa a céu aberto, com chão de grama e uma porteira', () => {
  const pen = building(Architecture.TIMBER_HOUSES, Side.SOUTH, BuildingKind.PEN);
  const middle = Math.floor(pen.width / 2);
  assert.equal(buildingBlockAt(pen, 1, 0, 1), BlockType.GRASS);
  assert.equal(buildingBlockAt(pen, 0, 1, 0), BlockType.OAK_WOOD, 'cerca');
  assert.equal(buildingBlockAt(pen, 1, 1, 0), BlockType.OAK_WOOD, 'cerca');
  assert.equal(buildingBlockAt(pen, 0, 2, 0), BlockType.AIR, 'só um bloco de altura');
  assert.equal(buildingBlockAt(pen, middle, 1, pen.depth - 1), BlockType.AIR, 'porteira');
  assert.equal(buildingBlockAt(pen, 2, 3, 2), BlockType.AIR, 'sem telhado');
});

test('o curral fica no chão e a céu aberto mesmo nas palafitas e nos salões escavados', () => {
  const stiltPen = building(Architecture.STILT_HOUSES, Side.SOUTH, BuildingKind.PEN);
  assert.equal(buildingBlockAt(stiltPen, 1, 0, 1), BlockType.GRASS);
  const carvedPen = building(Architecture.CARVED_HALLS, Side.SOUTH, BuildingKind.PEN);
  assert.equal(buildingBlockAt(carvedPen, 2, 3, 2), BlockType.AIR);
});

test('o posto de guarda é uma torre mais alta que as casas', () => {
  const post = building(Architecture.TIMBER_HOUSES, Side.SOUTH, BuildingKind.GUARD_POST);
  const house = building(Architecture.TIMBER_HOUSES);
  assert.ok(buildingTop(post) > buildingTop(house));
  assert.ok(post.width <= 5 && post.depth <= 5);
});

test('todo povoado tem um curral com animais; sem pastores, ele entra por último para não mexer nas casas', () => {
  const roster = buildingRoster({ population: 8, activities: [Activity.FARMING] });
  assert.equal(roster.at(-1).kind, BuildingKind.PEN);
  assert.equal(roster.filter((entry) => entry.kind === BuildingKind.PEN).length, 1);
  const herders = buildingRoster({ population: 8, activities: [Activity.HERDING] });
  assert.equal(herders.filter((entry) => entry.kind === BuildingKind.PEN).length, 1);
});

test('o posto da guarda tem placa sobre a porta, suporte de armas, seteiras no alto e ameias', () => {
  const post = building(Architecture.STONE_TOWNS, Side.SOUTH, BuildingKind.GUARD_POST);
  const top = post.style.wallHeight;
  assert.equal(buildingBlockAt(post, 1, 3, 2), BlockType.SIGN, 'placa sobre a porta');
  assert.equal(buildingBlockAt(post, 1, 2, 0), BlockType.WEAPON_RACK, 'suporte de armas na parede do fundo');
  [[1, 0], [0, 1], [2, 1], [1, 2]].forEach(([lx, lz]) => assert.equal(buildingBlockAt(post, lx, top - 1, lz), BlockType.AIR, `seteira ${lx},${lz}`));
  assert.equal(buildingBlockAt(post, 0, top - 1, 0), post.style.corner, 'cantos firmes');
  assert.equal(buildingBlockAt(post, 1, top + 1, 1), post.style.roof, 'plataforma');
  assert.equal(buildingBlockAt(post, 0, top + 2, 0), post.style.corner, 'ameia');
  assert.equal(buildingBlockAt(post, 1, top + 2, 0), BlockType.AIR, 'vão entre ameias');
});

test('a tenda de vigia das culturas nômades mantém o teto de couro, sem ameias', () => {
  const tent = building(Architecture.HIDE_TENTS, Side.SOUTH, BuildingKind.GUARD_POST);
  assert.equal(tent.style.roofShape, 'tent');
  assert.equal(buildingBlockAt(tent, 1, 3, 2), BlockType.SIGN);
  assert.notEqual(buildingBlockAt(tent, 0, buildingTop(tent) + 1, 0), tent.style.corner);
});

test('prédios públicos têm uma lanterna na parede ao lado da porta; casas e tendas baixas não', () => {
  const hall = building(Architecture.TIMBER_HOUSES, Side.SOUTH, BuildingKind.HALL);
  const door = doorCell(hall);
  assert.equal(buildingBlockAt(hall, door.lx + 1, 2, door.lz), BlockType.LANTERN);
  assert.equal(buildingBlockAt(hall, door.lx, 1, door.lz), BlockType.AIR, 'a porta continua livre');
  const house = building(Architecture.TIMBER_HOUSES);
  const houseDoor = doorCell(house);
  assert.notEqual(buildingBlockAt(house, houseDoor.lx + 1, 2, houseDoor.lz), BlockType.LANTERN);
  const tent = building(Architecture.HIDE_TENTS, Side.SOUTH, BuildingKind.SHOP);
  for (let ly = 0; ly < 6; ly += 1) for (let lx = 0; lx < tent.width; lx += 1) assert.notEqual(buildingBlockAt(tent, lx, ly, tent.depth - 1), BlockType.LANTERN);
});
