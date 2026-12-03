import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { Item } from '../src/inventory/items.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { InventorySession } from '../src/game/inventorySession.js';
import { requiredTool } from '../src/inventory/gatheringTools.js';
import { inventoryNoticeText } from '../src/hud/hotbarDisplay.js';
import { createFlatWorld } from './helpers.js';

const SPOT = Object.freeze({ x: 3, y: 5, z: 3 });
const RESOURCES = Object.freeze([
  { block: BlockType.OAK_WOOD, item: Item.OAK_WOOD, tool: Item.AXE, wrong: Item.SHOVEL, notice: InventoryNotice.NEEDS_AXE, text: 'Você precisa de um machado para cortar madeira' },
  { block: BlockType.SPRUCE_WOOD, item: Item.SPRUCE_WOOD, tool: Item.AXE, wrong: Item.PICKAXE, notice: InventoryNotice.NEEDS_AXE, text: 'Você precisa de um machado para cortar madeira' },
  { block: BlockType.ACACIA_WOOD, item: Item.ACACIA_WOOD, tool: Item.AXE, wrong: Item.SHOVEL, notice: InventoryNotice.NEEDS_AXE, text: 'Você precisa de um machado para cortar madeira' },
  { block: BlockType.JUNGLE_WOOD, item: Item.JUNGLE_WOOD, tool: Item.AXE, wrong: Item.PICKAXE, notice: InventoryNotice.NEEDS_AXE, text: 'Você precisa de um machado para cortar madeira' },
  { block: BlockType.STONE, item: Item.STONE, tool: Item.PICKAXE, wrong: Item.AXE, notice: InventoryNotice.NEEDS_PICKAXE, text: 'Você precisa de uma picareta para minerar pedra' },
  { block: BlockType.DIRT, item: Item.DIRT, tool: Item.SHOVEL, wrong: Item.PICKAXE, notice: InventoryNotice.NEEDS_SHOVEL, text: 'Você precisa de uma pá para cavar terra' },
  { block: BlockType.GRASS, item: Item.GRASS, tool: Item.SHOVEL, wrong: Item.AXE, notice: InventoryNotice.NEEDS_SHOVEL, text: 'Você precisa de uma pá para cavar terra' },
]);

function setup(block) {
  const world = createFlatWorld({ groundY: 4, block: BlockType.SAND });
  world.setBlock(SPOT.x, SPOT.y, SPOT.z, block);
  const notices = [];
  const session = new InventorySession({ world, onNotice: (notice) => notices.push(notice) });
  session.strength = 15;
  return { world, session, notices };
}

function hold(session, item, slot = 0) {
  session.inventory.add(item, 1);
  session.hotbar.assign(slot, item);
  session.hotbar.select(slot);
}

function assertRefused({ world, session, notices }, resource) {
  session.breakAt(SPOT);
  assert.equal(world.getBlock(SPOT.x, SPOT.y, SPOT.z), resource.block, 'o bloco continua inteiro');
  assert.equal(session.inventory.count(resource.item), 0, 'nenhum recurso entregue');
  assert.deepEqual(notices, [resource.notice]);
  assert.equal(inventoryNoticeText(notices[0]), resource.text);
}

RESOURCES.forEach((resource) => {
  const name = `${resource.item}`;

  test(`${name}: com a mão vazia o bloco fica e aparece o aviso da ferramenta certa`, () => {
    assertRefused(setup(resource.block), resource);
  });

  test(`${name}: com a ferramenta errada o bloco fica`, () => {
    const context = setup(resource.block);
    hold(context.session, resource.wrong);
    assertRefused(context, resource);
  });

  test(`${name}: a ferramenta certa só na mochila não basta`, () => {
    const context = setup(resource.block);
    context.session.inventory.add(resource.tool, 1);
    hold(context.session, resource.wrong, 1);
    assertRefused(context, resource);
  });

  test(`${name}: com a ferramenta certa selecionada, quebra e coleta como sempre`, () => {
    const { world, session, notices } = setup(resource.block);
    hold(session, resource.tool);
    session.breakAt(SPOT);
    assert.equal(world.getBlock(SPOT.x, SPOT.y, SPOT.z), BlockType.AIR);
    assert.equal(session.inventory.count(resource.item), 1);
    assert.equal(session.inventory.count(resource.tool), 1, 'a ferramenta não se gasta');
    assert.deepEqual(notices, []);
  });
});

test('móveis, objetos e blocos que não são recurso natural continuam quebrando à mão', () => {
  [BlockType.PLANKS, BlockType.COBBLESTONE, BlockType.CHEST, BlockType.TABLE, BlockType.CAMPFIRE, BlockType.SAND, BlockType.TRAINING_DUMMY, BlockType.FARMLAND]
    .forEach((block) => assert.equal(requiredTool(block), null, `bloco ${block}`));
  const { world, session } = setup(BlockType.PLANKS);
  session.breakAt(SPOT);
  assert.equal(world.getBlock(SPOT.x, SPOT.y, SPOT.z), BlockType.AIR);
  assert.equal(session.inventory.count(Item.PLANKS), 1);
});

test('a cama continua saindo inteira à mão, sem ferramenta', () => {
  const { world, session } = setup(BlockType.BED_FOOT_EAST);
  world.setBlock(SPOT.x + 1, SPOT.y, SPOT.z, BlockType.BED_HEAD_EAST);
  session.onBlockBroken((block, position) => world.setBlock(position.x + 1, position.y, position.z, BlockType.AIR));
  session.breakAt(SPOT);
  assert.equal(session.inventory.count(Item.BED), 1);
});
