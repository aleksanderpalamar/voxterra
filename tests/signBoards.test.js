import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SignBoards, signPlacement } from '../src/game/signBoards.js';
import { WallProp, wallPropBlock } from '../src/world/wallProps.js';
import { BlockType } from '../src/world/blockTypes.js';

const sign = (facing) => ({ prop: WallProp.SIGN, x: 10, y: 40, z: 20, block: wallPropBlock(WallProp.SIGN, facing) });

test('a inscrição fica na frente da tábua, virada para fora, em qualquer face', () => {
  const south = signPlacement(sign('south'));
  assert.ok(south.z > 20 + 2 / 16 && south.z < 20 + 3 / 16, 'logo à frente da tábua');
  assert.equal(south.x, 10.5);
  assert.equal(south.rotationY, 0);
  const north = signPlacement(sign('north'));
  assert.ok(north.z < 21 - 2 / 16 && north.z > 21 - 3 / 16);
  assert.equal(north.rotationY, Math.PI);
  const east = signPlacement(sign('east'));
  assert.ok(east.x > 10 + 2 / 16 && east.x < 10 + 3 / 16);
  assert.equal(east.rotationY, Math.PI / 2);
  const west = signPlacement(sign('west'));
  assert.ok(west.x < 11 - 2 / 16 && west.x > 11 - 3 / 16);
  assert.equal(west.rotationY, -Math.PI / 2);
  assert.ok(south.y > 40.4 && south.y < 40.55);
});

test('as inscrições acompanham as placas que existem no mundo perto do jogador', () => {
  const post = {
    kind: 'guard-post', width: 3, depth: 3, door: 'south', minX: 0, minZ: 0, padY: 30,
    style: { raise: 0, wallHeight: 5, roofShape: 'flat', wall: BlockType.COBBLESTONE, corner: BlockType.STONE, floor: BlockType.PLANKS, roof: BlockType.PLANKS, signboard: 'Posto da Guarda' },
  };
  const blocks = new Map([['1,33,3', wallPropBlock(WallProp.SIGN, 'south')]]);
  const world = { getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? BlockType.STONE };
  const synced = [];
  const boards = new SignBoards({ world, plansAround: () => [{ buildings: [post] }], view: { sync: (list) => synced.push(list) } });
  boards.update(1, { x: 1, y: 31, z: 6 });
  assert.deepEqual(synced.at(-1).map(({ text }) => text), ['Posto da Guarda']);
  blocks.delete('1,33,3');
  boards.update(1, { x: 1, y: 31, z: 6 });
  assert.deepEqual(synced.at(-1), [], 'placa quebrada não deixa inscrição flutuando');
  boards.update(1, { x: 300, y: 31, z: 6 });
  assert.deepEqual(synced.at(-1), []);
});
