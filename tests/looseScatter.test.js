import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { looseResourceAt } from '../src/world/looseResources.js';

function census(ground) {
  const found = new Map();
  for (let x = 0; x < 200; x += 1) for (let z = 0; z < 200; z += 1) {
    const block = looseResourceAt(47, x, z, ground);
    if (block !== null) found.set(block, (found.get(block) ?? 0) + 1);
  }
  return found;
}

test('gravetos e pedras soltas são raros, mas comuns o bastante para começar', () => {
  const grass = census(BlockType.GRASS);
  [BlockType.STICKS, BlockType.LOOSE_STONE].forEach((block) => {
    const share = (grass.get(block) ?? 0) / 40000;
    assert.ok(share > 0.003 && share < 0.03, `${block}: ${share}`);
  });
});

test('na pedra e na areia só aparecem pedras soltas; na água e no gelo, nada', () => {
  assert.deepEqual([...census(BlockType.STONE).keys()], [BlockType.LOOSE_STONE]);
  assert.deepEqual([...census(BlockType.SAND).keys()], [BlockType.LOOSE_STONE]);
  assert.equal(census(BlockType.WATER).size, 0);
  assert.equal(census(BlockType.ICE).size, 0);
});

test('a mesma semente põe os mesmos recursos nos mesmos lugares', () => {
  for (let x = 0; x < 50; x += 1) assert.equal(looseResourceAt(47, x, 3, BlockType.GRASS), looseResourceAt(47, x, 3, BlockType.GRASS));
});
