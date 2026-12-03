import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Architecture } from '../src/society/cultures.js';
import { BlockType, PLACEABLE_BLOCKS, blockName, isSolidBlock } from '../src/world/blockTypes.js';
import { ARCHITECTURE_STYLES, BuildingKind, styleFor } from '../src/settlement/architectureStyles.js';
import { Side } from '../src/settlement/buildingShape.js';
import { FURNITURE_BLOCKS, furnitureOf, isFurnished } from '../src/settlement/furniture.js';

function building(kind, door = Side.SOUTH, architecture = Architecture.TIMBER_HOUSES) {
  const style = styleFor(ARCHITECTURE_STYLES[architecture], kind);
  const [width, depth] = style.sizes[kind];
  return { kind, style, width, depth, door, minX: 0, minZ: 0, padY: 30 };
}

test('os móveis são blocos sólidos que o jogador pode colocar', () => {
  FURNITURE_BLOCKS.forEach((block) => {
    assert.ok(isSolidBlock(block));
    assert.ok(PLACEABLE_BLOCKS.includes(block));
    assert.notEqual(blockName(block), 'Unknown');
  });
});

test('a casa tem cama, mesa e baú encostados na parede oposta à porta', () => {
  const house = building(BuildingKind.HOUSE, Side.SOUTH);
  const pieces = furnitureOf(house);
  assert.deepEqual(pieces.map(({ block }) => block), [BlockType.BED, BlockType.TABLE, BlockType.CHEST]);
  pieces.forEach(({ lx, lz }) => {
    assert.equal(lz, 1, 'fileira do fundo');
    assert.ok(lx >= 1 && lx <= house.width - 2);
  });
});

test('a fileira do fundo acompanha a porta', () => {
  assert.ok(furnitureOf(building(BuildingKind.HOUSE, Side.NORTH)).every(({ lz }) => lz === 3));
  assert.ok(furnitureOf(building(BuildingKind.HOUSE, Side.WEST)).every(({ lx }) => lx === 3));
  assert.ok(furnitureOf(building(BuildingKind.HOUSE, Side.EAST)).every(({ lx }) => lx === 1));
});

test('cada prédio tem os móveis do seu uso', () => {
  const blocks = (kind) => new Set(furnitureOf(building(kind)).map(({ block }) => block));
  assert.ok(blocks(BuildingKind.WORKSHOP).has(BlockType.WORKBENCH));
  assert.ok(blocks(BuildingKind.SHOP).has(BlockType.CHEST));
  assert.ok(blocks(BuildingKind.HALL).has(BlockType.BED));
  assert.ok(blocks(BuildingKind.SHRINE).has(BlockType.BENCH));
  assert.ok(blocks(BuildingKind.BARN).has(BlockType.THATCH));
  assert.equal(furnitureOf(building(BuildingKind.PEN)).length, 0);
  assert.equal(furnitureOf(building(BuildingKind.GUARD_POST)).length, 0);
});

test('sempre sobra chão livre dentro de cada prédio', () => {
  Object.values(BuildingKind).forEach((kind) => {
    const shell = building(kind);
    let free = 0;
    for (let lz = 1; lz < shell.depth - 1; lz += 1) for (let lx = 1; lx < shell.width - 1; lx += 1) if (!isFurnished(shell, lx, lz)) free += 1;
    assert.ok(free > 0, kind);
  });
});
