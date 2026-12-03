import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { createOcclusionQuery } from '../src/world/worldQueries.js';
import { Species } from '../src/character/species.js';
import { ResidentAgent } from '../src/npc/residentAgent.js';
import { Routine } from '../src/npc/schedule.js';
import { WITNESS_RANGE, witnessesOf } from '../src/npc/witnesses.js';
import { createFlatWorld } from './helpers.js';

const GROUND = 5;
const CHEST = Object.freeze({ x: 8, y: GROUND, z: 8 });
const PLAN = Object.freeze({ settlementId: 's:0:0:0', buildings: [], well: { minX: 100, minZ: 100, padY: GROUND } });
const NORTH = 0;
const SOUTH = Math.PI;

function setup(blocks = []) {
  const world = createFlatWorld({ groundY: GROUND - 1, height: 32 });
  world.setBlock(CHEST.x, CHEST.y, CHEST.z, BlockType.CHEST);
  blocks.forEach(([x, y, z, block = BlockType.PLANKS]) => world.setBlock(x, y, z, block));
  return createOcclusionQuery(world);
}

function resident(x, z, yaw, index = 0) {
  const agent = new ResidentAgent({ id: `n${index}`, index, species: Species.HUMAN, size: 'medium' }, PLAN, { x, y: GROUND, z });
  agent.yaw = yaw;
  agent.assign(Routine.WORK, null, []);
  return agent;
}

test('um morador acordado, perto e olhando para o baú com a visão livre é testemunha', () => {
  const watcher = resident(8.5, 12.5, NORTH);
  assert.deepEqual(witnessesOf([watcher], CHEST, setup()), [watcher]);
});

test('olhando de lado, ainda vê; de costas, não', () => {
  const sideways = resident(8.5, 12.5, NORTH + Math.PI / 4);
  const backwards = resident(9.5, 12.5, SOUTH);
  assert.deepEqual(witnessesOf([sideways, backwards], CHEST, setup()), [sideways]);
});

test('longe demais não conta, mesmo olhando', () => {
  const far = resident(8.5, 8.5 + WITNESS_RANGE + 2, NORTH);
  assert.deepEqual(witnessesOf([far], CHEST, setup()), []);
});

test('uma parede entre o morador e o baú esconde a abertura', () => {
  const wall = [];
  for (let x = 0; x < 16; x += 1) for (let y = GROUND; y < GROUND + 4; y += 1) wall.push([x, y, 10]);
  const behindWall = resident(8.5, 12.5, NORTH);
  assert.deepEqual(witnessesOf([behindWall], CHEST, setup(wall)), []);
});

test('um vão de porta fechado com blocos também esconde; aberto, deixa ver', () => {
  const wallWithDoor = [];
  for (let x = 0; x < 16; x += 1) for (let y = GROUND; y < GROUND + 4; y += 1) if (!(x === 8 && y < GROUND + 2)) wallWithDoor.push([x, y, 10]);
  const outside = resident(8.5, 12.5, NORTH);
  assert.deepEqual(witnessesOf([outside], CHEST, setup(wallWithDoor)), [outside], 'pela porta aberta ele vê');
  const closed = [...wallWithDoor, [8, GROUND, 10], [8, GROUND + 1, 10]];
  assert.deepEqual(witnessesOf([outside], CHEST, setup(closed)), [], 'com a porta fechada, não');
});

test('móveis no caminho não tapam a vista', () => {
  const watcher = resident(8.5, 12.5, NORTH);
  assert.deepEqual(witnessesOf([watcher], CHEST, setup([[8, GROUND, 10, BlockType.TABLE]])), [watcher]);
});

test('quem dorme não testemunha, nem deitado na cama nem recolhido em casa; quem vai dormir ainda vê', () => {
  const inBed = resident(8.5, 12.5, NORTH, 1);
  inBed.assign(Routine.SLEEP, { x: 8.5, y: GROUND, z: 12.5 }, [], { foot: { x: 8, y: GROUND, z: 13 }, head: { x: 8, y: GROUND, z: 12 }, facing: 'north' });
  inBed.lieIn(inBed.bedToLieIn);
  inBed.yaw = NORTH;
  const tuckedIn = resident(9.5, 12.5, NORTH, 2);
  tuckedIn.assign(Routine.SLEEP, { x: 9.5, z: 12.5 }, []);
  const headingToBed = resident(7.5, 12.5, NORTH, 3);
  headingToBed.assign(Routine.SLEEP, { x: 7.5, z: 20.5 }, [{ x: 7.5, z: 20.5 }]);
  headingToBed.yaw = NORTH;
  assert.deepEqual(witnessesOf([inBed, tuckedIn, headingToBed], CHEST, setup()), [headingToBed]);
});
