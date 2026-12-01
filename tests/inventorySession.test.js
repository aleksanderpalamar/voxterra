import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InventorySession } from '../src/game/inventorySession.js';
import { DropAmount } from '../src/inventory/droppedItems.js';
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
  const saved = { inventory: { hasBag: false, slots: [{ item: Item.STONE, count: 3 }, null, null, null, null] }, hotbar: [null, Item.STONE], stashes: [] };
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
    stashes: [],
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

test('ao morrer, tudo vira um saco no local; os atalhos continuam apontando para os itens', () => {
  const { notices, session } = setup();
  session.inventory.add(Item.STONE, 5);
  session.dropAll({ x: 4.5, y: 30, z: 7.5 });
  assert.equal(session.inventory.capacity, 5);
  assert.equal(session.inventory.weight(), 0);
  assert.deepEqual(session.stashes, [{ position: { x: 4.5, y: 30, z: 7.5 }, hasBag: true, stacks: [{ item: Item.CAMPFIRE, count: 1 }, { item: Item.STONE, count: 5 }] }]);
  assert.equal(session.hotbar.selectedItem, Item.CAMPFIRE);
  assert.deepEqual(notices, [InventoryNotice.ITEMS_DROPPED]);
});

test('chegar perto do saco devolve os pertences e avisa', () => {
  const { notices, session } = setup();
  session.dropAll({ x: 4.5, y: 30, z: 7.5 });
  session.update({ x: 20, y: 30, z: 20 });
  assert.equal(session.stashes.length, 1);
  session.update({ x: 5, y: 30, z: 8 });
  assert.equal(session.stashes.length, 0);
  assert.equal(session.inventory.hasBag, true);
  assert.equal(session.inventory.count(Item.CAMPFIRE), 1);
  assert.deepEqual(notices, [InventoryNotice.ITEMS_DROPPED, InventoryNotice.ITEMS_RECOVERED]);
});

test('morrer de novo cria outro saco sem perder o primeiro', () => {
  const { session } = setup();
  session.dropAll({ x: 1, y: 30, z: 1 });
  session.inventory.add(Item.DIRT, 2);
  session.dropAll({ x: 50, y: 30, z: 50 });
  session.dropAll({ x: 60, y: 30, z: 60 });
  assert.equal(session.stashes.length, 2);
});

test('os sacos são salvos e restaurados junto com o inventário', () => {
  const { session } = setup();
  session.dropAll({ x: 1, y: 30, z: 1 });
  const saved = session.snapshot();
  assert.equal(saved.stashes.length, 1);
  const { session: restored } = setup({}, saved);
  assert.deepEqual(restored.stashes, session.stashes);
});

test('nearestStash informa o saco mais próximo e a distância', () => {
  const { session } = setup();
  assert.equal(session.nearestStash({ x: 0, y: 30, z: 0 }), null);
  session.dropAll({ x: 10, y: 30, z: 0 });
  session.inventory.add(Item.DIRT, 1);
  session.dropAll({ x: 0, y: 30, z: 4 });
  assert.deepEqual(session.nearestStash({ x: 0, y: 30, z: 0 }), { distance: 4, position: { x: 0, y: 30, z: 4 } });
});

const LOOKING_NORTH = Object.freeze({ position: { x: 0.5, y: 30, z: 0.5 }, lookDirection: () => ({ x: 0, y: 0, z: -1 }) });

test('soltar a pilha inteira ou só 1 tira do espaço e põe o item na frente do personagem', () => {
  const { session } = setup();
  session.inventory.add(Item.STONE, 5);
  session.dropFromSlot(1, DropAmount.ONE, LOOKING_NORTH);
  assert.equal(session.inventory.count(Item.STONE), 4);
  session.dropFromSlot(1, DropAmount.ALL, LOOKING_NORTH);
  assert.equal(session.inventory.count(Item.STONE), 0);
  const counts = session.droppedItems.list.map(({ item, count }) => `${item}:${count}`);
  assert.deepEqual(counts, ['stone:1', 'stone:4']);
  const [first] = session.droppedItems.list;
  assert.ok(first.position.z < 0);
});

test('soltar um espaço vazio não faz nada', () => {
  const { session } = setup();
  session.dropFromSlot(6, DropAmount.ALL, LOOKING_NORTH);
  assert.equal(session.droppedItems.list.length, 0);
});

test('a cada atualização os itens soltos caem e são recolhidos ao passar perto', () => {
  const { session } = setup({ '0,29,-1': BlockType.STONE });
  session.inventory.add(Item.SAND, 2);
  session.dropFromSlot(1, DropAmount.ALL, LOOKING_NORTH);
  for (let t = 0; t < 2.5; t += 0.05) session.update({ x: 30, y: 30, z: 30 }, 0.05);
  assert.equal(session.inventory.count(Item.SAND), 0);
  session.update({ x: 0.5, y: 30, z: -0.5 }, 0.05);
  assert.equal(session.inventory.count(Item.SAND), 2);
});
