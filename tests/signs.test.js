import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { WallProp, wallPropOf } from '../src/world/wallProps.js';
import { signTextAt } from '../src/settlement/signs.js';

const generator = new ChunkGenerator(47, 96);
const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(village);

function signCells(building) {
  const cells = [];
  for (let x = building.minX - 1; x <= building.minX + building.width; x += 1) {
    for (let z = building.minZ - 1; z <= building.minZ + building.depth; z += 1) {
      for (let y = building.padY; y < building.padY + 12; y += 1) {
        const chunk = generator.generate(chunkCoordinate(x), chunkCoordinate(z));
        if (wallPropOf(chunk.getBlock(x, y, z))?.prop === WallProp.SIGN) cells.push({ x, y, z });
      }
    }
  }
  return cells;
}

test('a placa do posto de Boldddeep diz "Posto da Guarda"', () => {
  const post = plan.buildings.find((building) => building.kind === 'guard-post');
  const cells = signCells(post);
  assert.equal(cells.length, 1);
  assert.equal(signTextAt([plan], cells[0]), 'Posto da Guarda');
});

test('fora de uma placa de prédio não há texto', () => {
  const post = plan.buildings.find((building) => building.kind === 'guard-post');
  assert.equal(signTextAt([plan], { x: post.minX, y: post.padY + 1, z: post.minZ }), null);
  assert.equal(signTextAt([plan], { x: 0, y: 0, z: 0 }), null);
});
