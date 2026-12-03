import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Architecture } from '../src/society/cultures.js';
import { BlockType, PLACEABLE_BLOCKS, blockName, isSolidBlock } from '../src/world/blockTypes.js';
import { ARCHITECTURE_STYLES, BuildingKind, styleFor } from '../src/settlement/architectureStyles.js';
import { Side } from '../src/settlement/buildingShape.js';
import { FURNITURE_BLOCKS, furnitureOf, isFurnished } from '../src/settlement/furniture.js';
import { BedPart, Facing, bedBlock, bedPartOf } from '../src/world/beds.js';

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

const isFoot = ({ block }) => bedPartOf(block)?.part === BedPart.FOOT;

test('a casa tem cama de dois blocos, mesa e baú; a cabeceira encosta na parede oposta à porta', () => {
  const house = building(BuildingKind.HOUSE, Side.SOUTH);
  const pieces = furnitureOf(house);
  assert.deepEqual(pieces, [
    { lx: 1, lz: 1, block: bedBlock(BedPart.HEAD, Facing.NORTH), ly: 0 },
    { lx: 1, lz: 2, block: bedBlock(BedPart.FOOT, Facing.NORTH), ly: 0 },
    { lx: 2, lz: 1, block: BlockType.TABLE, ly: 0 },
    { lx: 3, lz: 1, block: BlockType.CHEST, ly: 0 },
  ]);
});

test('a fileira do fundo acompanha a porta, e o pé da cama aponta para dentro', () => {
  const along = (door, axis, value) => furnitureOf(building(BuildingKind.HOUSE, door)).filter((piece) => !isFoot(piece)).every((piece) => piece[axis] === value);
  assert.ok(along(Side.NORTH, 'lz', 3));
  assert.ok(along(Side.WEST, 'lx', 3));
  assert.ok(along(Side.EAST, 'lx', 1));
  const foot = furnitureOf(building(BuildingKind.HOUSE, Side.WEST)).find(isFoot);
  assert.deepEqual([foot.lx, foot.lz, bedPartOf(foot.block).facing], [2, 1, Facing.EAST]);
});

test('cada prédio tem os móveis do seu uso', () => {
  const blocks = (kind) => new Set(furnitureOf(building(kind)).map(({ block }) => block));
  assert.ok(blocks(BuildingKind.WORKSHOP).has(BlockType.WORKBENCH));
  assert.ok(blocks(BuildingKind.SHOP).has(BlockType.CHEST));
  assert.ok(blocks(BuildingKind.HALL).has(BlockType.BED));
  assert.ok(blocks(BuildingKind.SHRINE).has(BlockType.BENCH));
  assert.ok(blocks(BuildingKind.BARN).has(BlockType.THATCH));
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

test('cada prédio mostra o seu uso: altar no santuário, balcão na loja, fardos empilhados no celeiro, cocho no curral', () => {
  const blocks = (kind) => furnitureOf(building(kind)).map(({ block }) => block);
  assert.ok(blocks(BuildingKind.SHRINE).includes(BlockType.ALTAR));
  const shop = furnitureOf(building(BuildingKind.SHOP, Side.SOUTH));
  assert.deepEqual(shop.filter(({ lz }) => lz === 2).map(({ lx, block }) => [lx, block]), [[1, BlockType.TABLE], [3, BlockType.TABLE]], 'balcão com passagem no meio');
  const barn = furnitureOf(building(BuildingKind.BARN));
  assert.ok(barn.some(({ block, ly }) => block === BlockType.THATCH && ly === 1), 'fardos em pilha');
  assert.ok(barn.some(({ block }) => block === BlockType.BARREL));
  assert.ok(blocks(BuildingKind.WORKSHOP).includes(BlockType.BARREL));
  assert.deepEqual([...new Set(blocks(BuildingKind.PEN))], [BlockType.TROUGH]);
});
