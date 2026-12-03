import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { BlockType } from '../src/world/blockTypes.js';
import { residentChestSettlement } from '../src/settlement/residentChests.js';

const generator = new ChunkGenerator(47, 96);
const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(village);
const blockAt = (x, y, z) => generator.generate(chunkCoordinate(x), chunkCoordinate(z)).getBlock(x, y, z);

function chestsOf(building) {
  const found = [];
  for (let x = building.minX; x < building.minX + building.width; x += 1) {
    for (let z = building.minZ; z < building.minZ + building.depth; z += 1) {
      for (let y = building.padY; y < building.padY + 6; y += 1) if (blockAt(x, y, z) === BlockType.CHEST) found.push({ x, y, z });
    }
  }
  return found;
}

test('os baús gerados nas casas de Boldddeep são dos moradores do povoado', () => {
  const house = plan.buildings.find((building) => building.kind === 'house');
  const chests = chestsOf(house);
  assert.ok(chests.length > 0);
  chests.forEach((chest) => assert.equal(residentChestSettlement([plan], chest), plan.settlementId));
});

test('um baú posto pelo jogador no chão de uma casa, ou fora dos prédios, não é de ninguém do povoado', () => {
  const house = plan.buildings.find((building) => building.kind === 'house');
  const [chest] = chestsOf(house);
  assert.equal(residentChestSettlement([plan], { ...chest, y: chest.y + 1 }), null);
  assert.equal(residentChestSettlement([plan], { x: plan.well.minX + 1, y: plan.well.padY + 2, z: plan.well.minZ + 5 }), null);
});
