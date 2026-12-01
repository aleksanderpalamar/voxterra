import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InventorySession } from '../src/game/inventorySession.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { Item } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

function fakeWorld(blocks = {}) {
  const map = new Map(Object.entries(blocks));
  return {
    contains: () => true,
    getBlock: (x, y, z) => map.get(`${x},${y},${z}`) ?? BlockType.AIR,
    setBlock: (x, y, z, type) => map.set(`${x},${y},${z}`, type),
  };
}

const FAR_BOX = Object.freeze({ min: { x: 100, y: 100, z: 100 }, max: { x: 101, y: 102, z: 101 } });

function setup(blocks, saved = null) {
  const world = fakeWorld(blocks);
  const notices = [];
  const session = new InventorySession({ world, onNotice: (notice) => notices.push(notice) });
  session.activate(RANGER, saved);
  return { world, notices, session };
}

test('sem inventário salvo, o personagem recebe o kit inicial', () => {
  const { session } = setup();
  assert.equal(session.inventory.hasBag, true);
  assert.equal(session.inventory.count(Item.CAMPFIRE), 1);
  assert.equal(session.hotbar.selectedItem, Item.CAMPFIRE);
});

test('com inventário salvo, restaura os espaços e os atalhos', () => {
  const saved = { inventory: { hasBag: false, slots: [{ item: Item.STONE, count: 3 }, null, null, null, null] }, hotbar: [null, Item.STONE] };
  const { session } = setup({}, saved);
  assert.equal(session.inventory.capacity, 5);
  assert.equal(session.inventory.count(Item.STONE), 3);
  assert.deepEqual(session.hotbar.snapshot(), [null, Item.STONE, null, null, null]);
});

test('quebrar recolhe o bloco para o inventário', () => {
  const { world, session } = setup({ '1,5,1': BlockType.STONE });
  session.breakAt({ x: 1, y: 5, z: 1 });
  assert.equal(world.getBlock(1, 5, 1), BlockType.AIR);
  assert.equal(session.inventory.count(Item.STONE), 1);
});

test('sem espaço, o bloco não quebra e o jogador é avisado', () => {
  const { world, notices, session } = setup({ '1,5,1': BlockType.STONE });
  [Item.DIRT, Item.SAND, Item.SNOW, Item.ICE, Item.CACTUS, Item.GRASS, Item.OAK_WOOD, Item.SPRUCE_WOOD, Item.ACACIA_WOOD].forEach((item) => session.inventory.add(item, 32));
  session.breakAt({ x: 1, y: 5, z: 1 });
  assert.equal(world.getBlock(1, 5, 1), BlockType.STONE);
  assert.deepEqual(notices, [InventoryNotice.NO_SPACE]);
});

test('folhas naturais quebram sem render item', () => {
  const { world, session } = setup({ '1,5,1': BlockType.SPRUCE_LEAVES });
  session.breakAt({ x: 1, y: 5, z: 1 });
  assert.equal(world.getBlock(1, 5, 1), BlockType.AIR);
  assert.equal(session.inventory.weight(), 10);
});

test('colocar gasta o item do atalho selecionado', () => {
  const { world, session } = setup({ '1,4,1': BlockType.STONE });
  const hit = { position: { x: 1, y: 4, z: 1 }, normal: { x: 0, y: 1, z: 0 } };
  session.placeAt(hit, FAR_BOX);
  assert.equal(world.getBlock(1, 5, 1), BlockType.CAMPFIRE);
  assert.equal(session.inventory.count(Item.CAMPFIRE), 0);
});

test('sem o item, colocar avisa e não altera o mundo', () => {
  const { world, notices, session } = setup({ '1,4,1': BlockType.STONE });
  const hit = { position: { x: 1, y: 4, z: 1 }, normal: { x: 0, y: 1, z: 0 } };
  session.placeAt(hit, FAR_BOX);
  session.placeAt(hit, FAR_BOX);
  session.hotbar.select(3);
  session.placeAt({ ...hit, normal: { x: 1, y: 0, z: 0 } }, FAR_BOX);
  assert.deepEqual(notices, [InventoryNotice.NO_ITEM, InventoryNotice.NO_ITEM]);
  assert.equal(world.getBlock(2, 4, 1), BlockType.AIR);
});

test('carga acima de FOR × 15 deixa o personagem a 5 pés', () => {
  const { session } = setup();
  assert.equal(session.speedFactor(35), 1);
  session.inventory.add(Item.STONE, 30);
  assert.equal(session.speedFactor(35), 5 / 35);
});

test('snapshot devolve inventário e atalhos para salvar', () => {
  const { session } = setup();
  assert.deepEqual(session.snapshot(), {
    inventory: { hasBag: true, slots: [{ item: Item.CAMPFIRE, count: 1 }, null, null, null, null, null, null, null, null, null] },
    hotbar: [Item.CAMPFIRE, null, null, null, null],
  });
});

test('avisa quem está ouvindo quando o inventário ou os atalhos mudam', () => {
  const { session } = setup({ '1,5,1': BlockType.STONE });
  let changes = 0;
  session.onChange(() => { changes += 1; });
  session.breakAt({ x: 1, y: 5, z: 1 });
  session.hotbar.select(2);
  assert.equal(changes, 2);
});
