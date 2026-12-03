import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InventorySession } from '../src/game/inventorySession.js';
import { DropAmount } from '../src/inventory/droppedItems.js';
import { AimKind } from '../src/inventory/aim.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { Item } from '../src/inventory/items.js';
import { KitEdition } from '../src/inventory/startingKit.js';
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

test('sem inventário salvo, o personagem recebe o kit inicial com a arma da classe e o boneco', () => {
  const { session } = setup();
  assert.equal(session.inventory.hasBag, true);
  assert.equal(session.inventory.count(Item.CAMPFIRE), 1);
  assert.equal(session.inventory.count(Item.LONGBOW), 1);
  assert.equal(session.hotbar.selectedItem, Item.CAMPFIRE);
  assert.deepEqual(session.hotbar.snapshot(), [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, null, null]);
});

test('um save com o kit antigo ganha o que falta uma única vez', () => {
  const slots = [{ item: Item.CAMPFIRE, count: 1 }, null, null, null, null, null, null, null, null, null];
  const legacy = { inventory: { hasBag: true, slots }, hotbar: [Item.CAMPFIRE, null, null, null, null], stashes: [], kit: KitEdition.CAMPFIRE_ONLY };
  const { session } = setup({}, legacy);
  assert.equal(session.inventory.count(Item.LONGBOW), 1);
  assert.deepEqual(session.hotbar.snapshot(), [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, null, null]);
  assert.equal(session.inventory.count(Item.ARROWS), 20);
  assert.equal(session.inventory.count(Item.GOLD_PIECE), 14);
  assert.equal(session.snapshot().kit, KitEdition.BACKGROUND_GOLD);
  const current = { ...legacy, kit: KitEdition.BACKGROUND_GOLD };
  assert.equal(setup({}, current).session.inventory.count(Item.LONGBOW), 0);
});

test('equipment informa o item na mão e tudo o que é carregado', () => {
  const { session } = setup();
  assert.deepEqual(session.equipment(), { held: Item.CAMPFIRE, carried: [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, Item.ARROWS, Item.GOLD_PIECE] });
  session.hotbar.select(1);
  assert.equal(session.equipment().held, Item.LONGBOW);
  session.hotbar.select(3);
  assert.equal(session.equipment().held, null);
});

test('uma arma no atalho não vira bloco ao colocar', () => {
  const { world, notices, session } = setup({ '1,4,1': BlockType.STONE });
  session.hotbar.select(1);
  session.placeAt({ position: { x: 1, y: 4, z: 1 }, normal: { x: 0, y: 1, z: 0 } }, FAR_BOX);
  assert.deepEqual(notices, [InventoryNotice.NOT_PLACEABLE]);
  assert.equal(world.getBlock(1, 5, 1), BlockType.AIR);
  assert.equal(session.inventory.count(Item.LONGBOW), 1);
});

test('com inventário salvo, restaura os espaços e os atalhos', () => {
  const saved = { inventory: { hasBag: false, slots: [{ item: Item.STONE, count: 3 }, null, null, null, null] }, hotbar: [null, Item.STONE], stashes: [] };
  const { session } = setup({}, saved);
  assert.equal(session.inventory.capacity, 5);
  assert.equal(session.inventory.count(Item.STONE), 3);
  assert.deepEqual(session.hotbar.snapshot(), [null, Item.STONE, null, null, null]);
});

test('quebrar recolhe o bloco para o inventário', () => {
  const { world, session } = setup({ '1,5,1': BlockType.COBBLESTONE });
  session.breakAt({ x: 1, y: 5, z: 1 });
  assert.equal(world.getBlock(1, 5, 1), BlockType.AIR);
  assert.equal(session.inventory.count(Item.COBBLESTONE), 1);
});

test('sem espaço, o bloco não quebra e o jogador é avisado', () => {
  const { world, notices, session } = setup({ '1,5,1': BlockType.COBBLESTONE });
  [Item.DIRT, Item.SAND, Item.SNOW, Item.ICE, Item.CACTUS, Item.GRASS, Item.OAK_WOOD, Item.SPRUCE_WOOD, Item.ACACIA_WOOD].forEach((item) => session.inventory.add(item, 32));
  session.breakAt({ x: 1, y: 5, z: 1 });
  assert.equal(world.getBlock(1, 5, 1), BlockType.COBBLESTONE);
  assert.deepEqual(notices, [InventoryNotice.NO_SPACE]);
});

test('folhas naturais quebram sem render item', () => {
  const { world, session } = setup({ '1,5,1': BlockType.SPRUCE_LEAVES });
  session.breakAt({ x: 1, y: 5, z: 1 });
  assert.equal(world.getBlock(1, 5, 1), BlockType.AIR);
  assert.equal(session.inventory.weight(), 23 + 14 / 50);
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
    kit: KitEdition.BACKGROUND_GOLD,
    inventory: { hasBag: true, slots: [{ item: Item.CAMPFIRE, count: 1 }, { item: Item.LONGBOW, count: 1 }, { item: Item.TRAINING_DUMMY, count: 1 }, { item: Item.ARROWS, count: 20 }, { item: Item.GOLD_PIECE, count: 14 }, null, null, null, null, null] },
    hotbar: [Item.CAMPFIRE, Item.LONGBOW, Item.TRAINING_DUMMY, null, null],
    stashes: [],
  });
});

test('avisa quem está ouvindo quando o inventário ou os atalhos mudam', () => {
  const { session } = setup({ '1,5,1': BlockType.COBBLESTONE });
  let changes = 0;
  session.onChange(() => { changes += 1; });
  session.breakAt({ x: 1, y: 5, z: 1 });
  session.hotbar.select(2);
  assert.equal(changes, 2);
});

test('ao morrer, tudo vira um saco no local e os atalhos ficam vazios', () => {
  const { notices, session } = setup();
  session.inventory.add(Item.STONE, 5);
  session.dropAll({ x: 4.5, y: 30, z: 7.5 });
  assert.equal(session.inventory.capacity, 5);
  assert.equal(session.inventory.weight(), 0);
  assert.deepEqual(session.stashes, [{ position: { x: 4.5, y: 30, z: 7.5 }, hasBag: true, stacks: [{ item: Item.CAMPFIRE, count: 1 }, { item: Item.LONGBOW, count: 1 }, { item: Item.TRAINING_DUMMY, count: 1 }, { item: Item.ARROWS, count: 20 }, { item: Item.GOLD_PIECE, count: 14 }, { item: Item.STONE, count: 5 }] }]);
  assert.equal(session.hotbar.selectedItem, null);
  assert.deepEqual(notices, [InventoryNotice.ITEMS_DROPPED]);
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
  session.dropFromSlot(5, DropAmount.ONE, LOOKING_NORTH);
  assert.equal(session.inventory.count(Item.STONE), 4);
  session.dropFromSlot(5, DropAmount.ALL, LOOKING_NORTH);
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


const EYE = Object.freeze({ x: 0.5, y: 31.6, z: 0.5 });
const DOWN_NORTH = (() => {
  const length = Math.hypot(1.2, 1.4);
  return { x: 0, y: -1.4 / length, z: -1.2 / length };
})();

function dropAndSettle(session) {
  session.dropFromSlot(5, DropAmount.ALL, LOOKING_NORTH);
  for (let t = 0; t < 2; t += 0.05) session.update(0.05);
}

test('mirar num item solto avisa quem está ouvindo e F o recolhe', () => {
  const { session } = setup({ '0,29,-1': BlockType.STONE });
  session.inventory.add(Item.SAND, 2);
  const aims = [];
  session.onAim((aimed) => aims.push(aimed));
  dropAndSettle(session);
  session.aim(EYE, DOWN_NORTH, 6);
  assert.equal(aims.at(-1).kind, AimKind.ITEM);
  assert.equal(aims.at(-1).entry.item, Item.SAND);
  session.pickUpAimed();
  assert.equal(session.inventory.count(Item.SAND), 2);
  assert.equal(session.droppedItems.list.length, 0);
  assert.equal(aims.at(-1), null);
});

test('sem mirar em nada, F não faz nada; ficar perto não recolhe sozinho', () => {
  const { session } = setup({ '0,29,-1': BlockType.STONE });
  session.inventory.add(Item.SAND, 2);
  dropAndSettle(session);
  for (let t = 0; t < 3; t += 0.05) session.update(0.05);
  session.aim(EYE, { x: 0, y: 1, z: 0 }, 6);
  session.pickUpAimed();
  assert.equal(session.inventory.count(Item.SAND), 0);
});

test('bloco na frente bloqueia a mira no item', () => {
  const { session } = setup({ '0,29,-1': BlockType.STONE });
  session.inventory.add(Item.SAND, 2);
  dropAndSettle(session);
  session.aim(EYE, DOWN_NORTH, 0.5);
  assert.equal(session.aimed, null);
});

test('sem espaço para o item mirado, avisa e o item fica no chão', () => {
  const { notices, session } = setup({ '0,29,-1': BlockType.STONE });
  session.inventory.add(Item.SAND, 2);
  dropAndSettle(session);
  [Item.DIRT, Item.STONE, Item.SNOW, Item.ICE, Item.CACTUS, Item.GRASS, Item.OAK_WOOD, Item.SPRUCE_WOOD, Item.ACACIA_WOOD].forEach((item) => session.inventory.add(item, 32));
  session.aim(EYE, DOWN_NORTH, 6);
  session.pickUpAimed();
  assert.equal(session.droppedItems.list.length, 1);
  assert.equal(notices.at(-1), InventoryNotice.NO_SPACE);
});

test('mirar no saco da morte e apertar F devolve os pertences', () => {
  const { notices, session } = setup();
  session.dropAll({ x: 0.5, y: 30, z: -1.5 });
  session.aim({ x: 0.5, y: 31.6, z: 0.5 }, (() => { const l = Math.hypot(1.25, 2); return { x: 0, y: -1.25 / l, z: -2 / l }; })(), 6);
  assert.equal(session.aimed.kind, AimKind.STASH);
  session.pickUpAimed();
  assert.equal(session.stashes.length, 0);
  assert.equal(session.inventory.hasBag, true);
  assert.equal(notices.at(-1), InventoryNotice.ITEMS_RECOVERED);
});

test('quando um item acaba, o atalho dele fica vazio; sobrando algum, o atalho continua', () => {
  const { session } = setup({ '1,4,1': BlockType.STONE });
  session.inventory.add(Item.STONE, 3);
  session.hotbar.assign(1, Item.STONE);
  session.dropFromSlot(5, DropAmount.ONE, LOOKING_NORTH);
  assert.equal(session.hotbar.snapshot()[1], Item.STONE);
  session.dropFromSlot(5, DropAmount.ALL, LOOKING_NORTH);
  assert.equal(session.hotbar.snapshot()[1], null);
  const hit = { position: { x: 1, y: 4, z: 1 }, normal: { x: 0, y: 1, z: 0 } };
  session.placeAt(hit, FAR_BOX);
  assert.equal(session.hotbar.snapshot()[0], null);
});

test('heldItem é o item do atalho selecionado enquanto houver algum no inventário', () => {
  const { session } = setup();
  assert.equal(session.heldItem(), Item.CAMPFIRE);
  session.hotbar.select(3);
  assert.equal(session.heldItem(), null);
  session.hotbar.select(0);
  session.inventory.remove(Item.CAMPFIRE, 1);
  assert.equal(session.heldItem(), null);
});

test('um save antigo com o inventário cheio guarda o kit pendente para tentar de novo', () => {
  const full = [Item.STONE, Item.DIRT, Item.SAND, Item.SNOW, Item.ICE].map((item) => ({ item, count: 32 }));
  const legacy = { inventory: { hasBag: false, slots: full }, hotbar: [null, null, null, null, null], stashes: [], kit: KitEdition.CAMPFIRE_ONLY };
  const { session } = setup({}, legacy);
  assert.equal(session.inventory.count(Item.LONGBOW), 0);
  assert.equal(session.snapshot().kit, KitEdition.CAMPFIRE_ONLY);
});
