import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BED_RADIUS, CAMP_RADIUS, hasPrivateBed, isNearBed, isNearCampfire } from '../src/survival/restSites.js';
import { BlockType } from '../src/world/blockTypes.js';

function worldWith(campfires) {
  const keys = new Set(campfires.map(({ x, y, z }) => `${x},${y},${z}`));
  return (x, y, z) => (keys.has(`${x},${y},${z}`) ? BlockType.CAMPFIRE : BlockType.AIR);
}

const PLAYER = Object.freeze({ x: 10.5, y: 20, z: -3.5 });

test('acampamento vale até 4 blocos de distância da fogueira', () => {
  assert.equal(CAMP_RADIUS, 4);
  assert.equal(isNearCampfire(worldWith([{ x: 14, y: 20, z: -4 }]), PLAYER), true);
  assert.equal(isNearCampfire(worldWith([{ x: 10, y: 19, z: -1 }]), PLAYER), true);
});

test('fogueira longe demais ou ausente não conta como acampamento', () => {
  assert.equal(isNearCampfire(worldWith([]), PLAYER), false);
  assert.equal(isNearCampfire(worldWith([{ x: 15, y: 20, z: -4 }]), PLAYER), false);
  assert.equal(isNearCampfire(worldWith([{ x: 10, y: 25, z: -4 }]), PLAYER), false);
});

function worldWithBed(beds) {
  const keys = new Set(beds.map(({ x, y, z }) => `${x},${y},${z}`));
  return (x, y, z) => (keys.has(`${x},${y},${z}`) ? BlockType.BED : BlockType.AIR);
}

test('a cama vale como lugar de descanso a até 2 blocos', () => {
  assert.equal(BED_RADIUS, 2);
  assert.equal(isNearBed(worldWithBed([{ x: 12, y: 20, z: -4 }]), PLAYER), true);
  assert.equal(isNearBed(worldWithBed([{ x: 13, y: 20, z: -4 }]), PLAYER), false);
});

test('só a sua cama conta: as camas dos povoados pertencem aos moradores', () => {
  const getBlock = worldWithBed([{ x: 11, y: 20, z: -3 }]);
  assert.equal(hasPrivateBed(getBlock, () => false, PLAYER), true);
  assert.equal(hasPrivateBed(getBlock, () => true, PLAYER), false);
  assert.equal(hasPrivateBed(worldWithBed([]), () => false, PLAYER), false);
});
