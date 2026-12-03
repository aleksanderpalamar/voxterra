import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BedOwnership } from '../src/survival/bedOwnership.js';
import { BedPart, Facing, bedAnchor, bedBlock } from '../src/world/beds.js';
import { BlockType } from '../src/world/blockTypes.js';

test('as duas metades da cama têm a mesma identidade: a posição do pé', () => {
  const foot = { x: 3, y: 10, z: 5 };
  assert.deepEqual(bedAnchor(bedBlock(BedPart.FOOT, Facing.EAST), foot), foot);
  assert.deepEqual(bedAnchor(bedBlock(BedPart.HEAD, Facing.EAST), { x: 4, y: 10, z: 5 }), foot);
  assert.deepEqual(bedAnchor(bedBlock(BedPart.HEAD, Facing.NORTH), { x: 3, y: 10, z: 4 }), foot);
  assert.equal(bedAnchor(BlockType.STONE, foot), null);
});

test('o registro guarda, solta e sobrevive ao save', () => {
  const owned = new BedOwnership();
  const foot = { x: -80, y: 40, z: -120 };
  owned.claim(foot);
  assert.equal(owned.owns(foot), true);
  const loaded = BedOwnership.fromJSON(JSON.parse(JSON.stringify(owned.toJSON())));
  assert.equal(loaded.owns(foot), true);
  loaded.release(foot);
  assert.equal(loaded.owns(foot), false);
});

test('dados ausentes ou estragados no save viram um registro vazio', () => {
  assert.equal(BedOwnership.fromJSON(null).owns({ x: 0, y: 0, z: 0 }), false);
  const loaded = BedOwnership.fromJSON(['1,2,3', 'lixo', 7, '1.5,2,3']);
  assert.equal(loaded.owns({ x: 1, y: 2, z: 3 }), true);
  assert.deepEqual(loaded.toJSON(), ['1,2,3']);
});
