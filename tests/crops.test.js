import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Architecture } from '../src/society/cultures.js';
import { Activity } from '../src/society/economy.js';
import { BlockType, PLACEABLE_BLOCKS, isOpaqueBlock, isSolidBlock } from '../src/world/blockTypes.js';
import { ARCHITECTURE_STYLES, BuildingKind, styleFor } from '../src/settlement/architectureStyles.js';
import { Side, buildingBlockAt, doorCell } from '../src/settlement/buildingShape.js';
import { buildingRoster } from '../src/settlement/settlementLayout.js';
import { cropsOf } from '../src/settlement/crops.js';
import { ITEMS, Item, itemForBlock } from '../src/inventory/items.js';

function field(architecture = Architecture.TIMBER_HOUSES, door = Side.SOUTH) {
  const style = styleFor(ARCHITECTURE_STYLES[architecture], BuildingKind.FIELD);
  const [width, depth] = style.sizes[BuildingKind.FIELD];
  return { kind: BuildingKind.FIELD, style, width, depth, door, minX: 0, minZ: 0, padY: 30 };
}

test('povoados que plantam ganham uma lavoura logo depois do celeiro', () => {
  const roster = buildingRoster({ population: 8, activities: [Activity.FARMING, Activity.TRADE] });
  const kinds = roster.map((entry) => entry.kind);
  assert.equal(kinds.indexOf(BuildingKind.FIELD), kinds.indexOf(BuildingKind.BARN) + 1);
  assert.equal(buildingRoster({ population: 8, activities: [Activity.TRADE] }).some((entry) => entry.kind === BuildingKind.FIELD), false);
});

test('a lavoura é cercada, a céu aberto, com chão de terra arada', () => {
  const plot = field(Architecture.STILT_HOUSES);
  assert.equal(buildingBlockAt(plot, 2, 0, 2), BlockType.FARMLAND);
  assert.equal(buildingBlockAt(plot, 0, 1, 0), plot.style.corner, 'cerca');
  assert.equal(buildingBlockAt(plot, 0, 2, 0), BlockType.AIR);
  const gate = doorCell(plot);
  assert.equal(buildingBlockAt(plot, gate.lx, 1, gate.lz), BlockType.AIR, 'porteira');
});

test('o trigo cobre o interior e deixa um corredor livre a partir da porteira', () => {
  [Side.SOUTH, Side.EAST].forEach((door) => {
    const plot = field(Architecture.TIMBER_HOUSES, door);
    const crops = cropsOf(plot);
    const gate = doorCell(plot);
    const aisle = door === Side.SOUTH ? ({ lx }) => lx === gate.lx : ({ lz }) => lz === gate.lz;
    assert.ok(crops.length >= 16);
    assert.ok(crops.every((cell) => cell.block === BlockType.WHEAT && !aisle(cell)));
    assert.ok(crops.every(({ lx, lz }) => lx > 0 && lz > 0 && lx < plot.width - 1 && lz < plot.depth - 1));
  });
  assert.deepEqual(cropsOf({ ...field(), kind: BuildingKind.BARN }), []);
});

test('o trigo é visível através das hastes, colhe-se como item e não se planta como bloco', () => {
  assert.equal(isSolidBlock(BlockType.WHEAT), true);
  assert.equal(isOpaqueBlock(BlockType.WHEAT), false);
  assert.equal(itemForBlock(BlockType.WHEAT), Item.WHEAT);
  assert.equal(itemForBlock(BlockType.FARMLAND), Item.DIRT);
  assert.equal(ITEMS[Item.WHEAT].block, null);
  assert.equal(PLACEABLE_BLOCKS.includes(BlockType.WHEAT), false);
});
