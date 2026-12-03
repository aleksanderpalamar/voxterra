import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { ChunkStreamer } from '../src/world/chunkStreamer.js';
import { ChunkedWorld } from '../src/world/chunkedWorld.js';
import { MemoryWorldStore } from '../src/persistence/memoryWorldStore.js';
import { BlockType, blockName, isSolidBlock } from '../src/world/blockTypes.js';
import { CHUNK_SIZE } from '../src/world/chunkLayout.js';
import { Item, ITEMS, MAX_STACK, itemForBlock } from '../src/inventory/items.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { InventorySession } from '../src/game/inventorySession.js';
import { requiredTool } from '../src/inventory/gatheringTools.js';
import { createTargetQuery } from '../src/world/worldQueries.js';
import { createFlatWorld } from './helpers.js';

const HEIGHT = 96;
const generator = new ChunkGenerator(47, HEIGHT);
const SETTINGS = Object.freeze({ loadRadius: 0, unloadRadius: 1, maxInFlight: 1 });
const LOOSE = Object.freeze([
  { block: BlockType.STICKS, item: Item.STICK },
  { block: BlockType.LOOSE_STONE, item: Item.LOOSE_STONE },
]);

function findLoose(chunk, block) {
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let z = 0; z < CHUNK_SIZE; z += 1) {
      for (let x = 0; x < CHUNK_SIZE; x += 1) {
        const wx = chunk.originX + x;
        const wz = chunk.originZ + z;
        if (chunk.getBlock(wx, y, wz) === block) return { x: wx, y, z: wz };
      }
    }
  }
  return null;
}

function chunksAround(radius) {
  const chunks = [];
  for (let cz = -radius; cz <= radius; cz += 1) for (let cx = -radius; cx <= radius; cx += 1) chunks.push(generator.generate(cx, cz));
  return chunks;
}

const sample = chunksAround(3);

LOOSE.forEach(({ block, item }) => {
  test(`${blockName(block)}: aparece pelo mundo, solto sobre o chão, e é diferente do bloco que pede ferramenta`, () => {
    const spots = sample.map((chunk) => findLoose(chunk, block)).filter((spot) => spot !== null);
    assert.ok(spots.length >= 5, `só ${spots.length} chunks com ${blockName(block)}`);
    spots.forEach((spot) => {
      const chunk = sample.find((entry) => entry.originX <= spot.x && spot.x < entry.originX + CHUNK_SIZE && entry.originZ <= spot.z && spot.z < entry.originZ + CHUNK_SIZE);
      assert.ok(isSolidBlock(chunk.getBlock(spot.x, spot.y - 1, spot.z)), 'apoiado no chão');
    });
    assert.notEqual(block, BlockType.STONE);
    assert.equal(requiredTool(block), null, 'sai à mão');
    assert.equal(isSolidBlock(block), false, 'não atrapalha a caminhada');
    assert.equal(itemForBlock(block), item);
    assert.equal(ITEMS[item].block, null, 'o item não vira bloco de novo');
  });

  test(`${blockName(block)}: dá para mirar e recolher à mão; ele some e entra na mochila`, () => {
    const world = createFlatWorld({ groundY: 4 });
    world.setBlock(2, 5, 2, block);
    assert.equal(createTargetQuery(world)(2, 5, 2), true);
    const session = new InventorySession({ world });
    session.strength = 15;
    session.breakAt({ x: 2, y: 5, z: 2 });
    assert.equal(world.getBlock(2, 5, 2), BlockType.AIR);
    assert.equal(session.inventory.count(item), 1);
  });

  test(`${blockName(block)}: com a mochila cheia ele não some`, () => {
    const world = createFlatWorld({ groundY: 4 });
    world.setBlock(2, 5, 2, block);
    const notices = [];
    const session = new InventorySession({ world, onNotice: (notice) => notices.push(notice) });
    session.strength = 30;
    while (session.inventory.add(Item.SAND, MAX_STACK) > 0);
    session.breakAt({ x: 2, y: 5, z: 2 });
    assert.equal(world.getBlock(2, 5, 2), block);
    assert.equal(session.inventory.count(item), 0);
    assert.deepEqual(notices, [InventoryNotice.NO_SPACE]);
  });
});

async function streamChunk(store, chunkX, chunkZ) {
  const world = new ChunkedWorld(HEIGHT);
  const source = { generate: async (x, z) => generator.generate(x, z).blocks };
  const streamer = new ChunkStreamer({ world, generator: source, store, settings: SETTINGS, onError: (error) => { throw error; } });
  await streamer.loadAround({ x: chunkX * CHUNK_SIZE + 8, y: 40, z: chunkZ * CHUNK_SIZE + 8 });
  return world;
}

test('recolhido e salvo, o recurso solto não volta ao recarregar a área', async () => {
  const chunk = sample.find((entry) => findLoose(entry, BlockType.STICKS) !== null);
  const spot = findLoose(chunk, BlockType.STICKS);
  const store = new MemoryWorldStore();
  const world = await streamChunk(store, chunk.chunkX, chunk.chunkZ);
  const session = new InventorySession({ world });
  session.strength = 15;
  session.breakAt(spot);
  assert.equal(session.inventory.count(Item.STICK), 1);
  const loaded = world.getChunk(chunk.chunkX, chunk.chunkZ);
  await store.saveChunk(chunk.chunkX, chunk.chunkZ, loaded.blocks);
  const reloaded = await streamChunk(store, chunk.chunkX, chunk.chunkZ);
  assert.equal(reloaded.getBlock(spot.x, spot.y, spot.z), BlockType.AIR);
});
