import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BedSession } from '../src/game/bedSession.js';
import { InventorySession } from '../src/game/inventorySession.js';
import { Item } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';
import { BedPart, Facing, bedBlock } from '../src/world/beds.js';

const FAR_AWAY = Object.freeze({ minX: 100, minY: 100, minZ: 100, maxX: 101, maxY: 102, maxZ: 101 });
const FLOOR_HIT = Object.freeze({ position: { x: 0, y: 9, z: 0 }, normal: { x: 0, y: 1, z: 0 } });

function setup() {
  const blocks = new Map();
  const world = {
    contains: () => true,
    getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? (y < 10 ? BlockType.STONE : BlockType.AIR),
    setBlock: (x, y, z, block) => blocks.set(`${x},${y},${z}`, block),
  };
  const inventory = new InventorySession({ world, onNotice: () => {} });
  inventory.strength = 15;
  inventory.inventory.add(Item.BED, 1);
  inventory.hotbar.assign(0, Item.BED);
  inventory.hotbar.select(0);
  return { beds: new BedSession({ inventory, world }), inventory, world };
}

test('a cama ocupa dois blocos: o pé onde se mira e a cabeceira adiante, na direção do olhar', () => {
  const { beds, inventory, world } = setup();
  assert.equal(beds.placeHeld(FLOOR_HIT, FAR_AWAY, { x: 1, y: -0.5, z: 0.1 }), true);
  assert.equal(world.getBlock(0, 10, 0), bedBlock(BedPart.FOOT, Facing.EAST));
  assert.equal(world.getBlock(1, 10, 0), bedBlock(BedPart.HEAD, Facing.EAST));
  assert.equal(inventory.count(Item.BED), 0);
});

test('sem espaço para a cabeceira, a cama não é colocada', () => {
  const { beds, inventory, world } = setup();
  world.setBlock(0, 10, -1, BlockType.STONE);
  assert.equal(beds.placeHeld(FLOOR_HIT, FAR_AWAY, { x: 0, y: 0, z: -1 }), true);
  assert.equal(world.getBlock(0, 10, 0), BlockType.AIR);
  assert.equal(inventory.count(Item.BED), 1);
});

test('quebrar qualquer metade desmonta a cama inteira e devolve uma cama', () => {
  const { beds, inventory, world } = setup();
  beds.placeHeld(FLOOR_HIT, FAR_AWAY, { x: 0, y: 0, z: 1 });
  inventory.breakAt({ x: 0, y: 10, z: 1 });
  assert.equal(world.getBlock(0, 10, 0), BlockType.AIR);
  assert.equal(world.getBlock(0, 10, 1), BlockType.AIR);
  assert.equal(inventory.count(Item.BED), 1);
});
