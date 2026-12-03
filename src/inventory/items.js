import { BlockType } from '../world/blockTypes.js';
import { BED_PART_BLOCKS } from '../world/beds.js';

export const MAX_STACK = 32;

export const Item = Object.freeze({
  GRASS: 'grass',
  DIRT: 'dirt',
  STONE: 'stone',
  SAND: 'sand',
  SNOW: 'snow',
  ICE: 'ice',
  CACTUS: 'cactus',
  OAK_WOOD: 'oak-wood',
  SPRUCE_WOOD: 'spruce-wood',
  ACACIA_WOOD: 'acacia-wood',
  JUNGLE_WOOD: 'jungle-wood',
  OAK_LEAVES: 'oak-leaves',
  CAMPFIRE: 'campfire',
  TRAINING_DUMMY: 'training-dummy',
  BAG: 'bag',
  ARCANE_STAFF: 'arcane-staff',
  DRUIDIC_STAFF: 'druidic-staff',
  LONGBOW: 'longbow',
  LONGSWORD: 'longsword',
  BATTLEAXE: 'battleaxe',
  ARROWS: 'arrows',
  PLANKS: 'planks',
  COBBLESTONE: 'cobblestone',
  THATCH: 'thatch',
  MUD_BRICK: 'mud-brick',
  HIDE: 'hide',
  BED: 'bed',
  CHEST: 'chest',
  TABLE: 'table',
  BENCH: 'bench',
  WORKBENCH: 'workbench',
  WHEAT: 'wheat',
  WOOL: 'wool',
  MILK: 'milk',
  EGG: 'egg',
  SHEEP: 'sheep',
  COW: 'cow',
  CHICKEN: 'chicken',
  COPPER_PIECE: 'copper-piece',
  SILVER_PIECE: 'silver-piece',
  GOLD_PIECE: 'gold-piece',
  AXE: 'axe',
  PICKAXE: 'pickaxe',
  SHOVEL: 'shovel',
  STICK: 'stick',
  LOOSE_STONE: 'loose-stone',
});

function blockItem(id, name, weight, block) {
  return Object.freeze({ id, name, weight, maxStack: MAX_STACK, block });
}

function produceItem(id, name, weight) {
  return Object.freeze({ id, name, weight, maxStack: MAX_STACK, block: null });
}

function gearItem(id, name, weight) {
  return Object.freeze({ id, name, weight, maxStack: 1, block: null });
}

export const ARROW_STACK = 20;
export const COIN_STACK = 500;
export const COIN_WEIGHT = 1 / 50;

function coinItem(id, name) {
  return Object.freeze({ id, name, weight: COIN_WEIGHT, maxStack: COIN_STACK, block: null });
}

export const ITEMS = Object.freeze({
  [Item.GRASS]: blockItem(Item.GRASS, 'Grass', 4, BlockType.GRASS),
  [Item.DIRT]: blockItem(Item.DIRT, 'Dirt', 4, BlockType.DIRT),
  [Item.STONE]: blockItem(Item.STONE, 'Stone', 6, BlockType.STONE),
  [Item.SAND]: blockItem(Item.SAND, 'Sand', 4, BlockType.SAND),
  [Item.SNOW]: blockItem(Item.SNOW, 'Snow', 4, BlockType.SNOW),
  [Item.ICE]: blockItem(Item.ICE, 'Ice', 3, BlockType.ICE),
  [Item.CACTUS]: blockItem(Item.CACTUS, 'Cactus', 2, BlockType.CACTUS),
  [Item.OAK_WOOD]: blockItem(Item.OAK_WOOD, 'Oak Wood', 3, BlockType.OAK_WOOD),
  [Item.SPRUCE_WOOD]: blockItem(Item.SPRUCE_WOOD, 'Spruce Wood', 3, BlockType.SPRUCE_WOOD),
  [Item.ACACIA_WOOD]: blockItem(Item.ACACIA_WOOD, 'Acacia Wood', 3, BlockType.ACACIA_WOOD),
  [Item.JUNGLE_WOOD]: blockItem(Item.JUNGLE_WOOD, 'Jungle Wood', 3, BlockType.JUNGLE_WOOD),
  [Item.OAK_LEAVES]: blockItem(Item.OAK_LEAVES, 'Oak Leaves', 0.5, BlockType.PERSISTENT_LEAVES),
  [Item.CAMPFIRE]: blockItem(Item.CAMPFIRE, 'Campfire', 5, BlockType.CAMPFIRE),
  [Item.TRAINING_DUMMY]: blockItem(Item.TRAINING_DUMMY, 'Training Dummy', 10, BlockType.TRAINING_DUMMY),
  [Item.PLANKS]: blockItem(Item.PLANKS, 'Planks', 2, BlockType.PLANKS),
  [Item.COBBLESTONE]: blockItem(Item.COBBLESTONE, 'Cobblestone', 6, BlockType.COBBLESTONE),
  [Item.THATCH]: blockItem(Item.THATCH, 'Thatch', 1, BlockType.THATCH),
  [Item.MUD_BRICK]: blockItem(Item.MUD_BRICK, 'Mud Brick', 5, BlockType.MUD_BRICK),
  [Item.HIDE]: blockItem(Item.HIDE, 'Hide', 1, BlockType.HIDE),
  [Item.BED]: blockItem(Item.BED, 'Bed', 20, BlockType.BED),
  [Item.CHEST]: blockItem(Item.CHEST, 'Chest', 25, BlockType.CHEST),
  [Item.TABLE]: blockItem(Item.TABLE, 'Table', 15, BlockType.TABLE),
  [Item.BENCH]: blockItem(Item.BENCH, 'Bench', 8, BlockType.BENCH),
  [Item.WORKBENCH]: blockItem(Item.WORKBENCH, 'Workbench', 25, BlockType.WORKBENCH),
  [Item.BAG]: gearItem(Item.BAG, 'Backpack', 5),
  [Item.ARCANE_STAFF]: gearItem(Item.ARCANE_STAFF, 'Arcane Staff', 4),
  [Item.DRUIDIC_STAFF]: gearItem(Item.DRUIDIC_STAFF, 'Druidic Staff', 4),
  [Item.LONGBOW]: gearItem(Item.LONGBOW, 'Longbow', 2),
  [Item.LONGSWORD]: gearItem(Item.LONGSWORD, 'Longsword', 3),
  [Item.BATTLEAXE]: gearItem(Item.BATTLEAXE, 'Battleaxe', 4),
  [Item.AXE]: gearItem(Item.AXE, 'Axe', 3),
  [Item.PICKAXE]: gearItem(Item.PICKAXE, 'Pickaxe', 10),
  [Item.SHOVEL]: gearItem(Item.SHOVEL, 'Shovel', 5),
  [Item.ARROWS]: Object.freeze({ id: Item.ARROWS, name: 'Arrows', weight: 0.05, maxStack: ARROW_STACK, block: null }),
  [Item.WHEAT]: produceItem(Item.WHEAT, 'Wheat', 1),
  [Item.WOOL]: produceItem(Item.WOOL, 'Wool', 1),
  [Item.MILK]: produceItem(Item.MILK, 'Milk', 2),
  [Item.EGG]: produceItem(Item.EGG, 'Egg', 0.1),
  [Item.STICK]: produceItem(Item.STICK, 'Stick', 0.25),
  [Item.LOOSE_STONE]: produceItem(Item.LOOSE_STONE, 'Loose Stone', 1),
  [Item.SHEEP]: gearItem(Item.SHEEP, 'Sheep', 1),
  [Item.COW]: gearItem(Item.COW, 'Cow', 1),
  [Item.CHICKEN]: gearItem(Item.CHICKEN, 'Chicken', 1),
  [Item.COPPER_PIECE]: coinItem(Item.COPPER_PIECE, 'Copper Piece'),
  [Item.SILVER_PIECE]: coinItem(Item.SILVER_PIECE, 'Silver Piece'),
  [Item.GOLD_PIECE]: coinItem(Item.GOLD_PIECE, 'Gold Piece'),
});

const HARVESTS = Object.freeze([
  [BlockType.WHEAT, Item.WHEAT],
  [BlockType.FARMLAND, Item.DIRT],
  [BlockType.STICKS, Item.STICK],
  [BlockType.LOOSE_STONE, Item.LOOSE_STONE],
  ...BED_PART_BLOCKS.map((block) => [block, Item.BED]),
]);

const BLOCK_DROPS = new Map([
  ...Object.values(ITEMS)
    .filter(({ block }) => block !== null)
    .map(({ id, block }) => [block, id]),
  ...HARVESTS,
]);

export function itemForBlock(blockType) {
  return BLOCK_DROPS.get(blockType) ?? null;
}
