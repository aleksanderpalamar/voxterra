export const BlockType = Object.freeze({
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  OAK_WOOD: 4,
  OAK_LEAVES: 5,
  SAND: 6,
  SNOW: 7,
  WATER: 8,
  ICE: 9,
  SPRUCE_LEAVES: 10,
  CACTUS: 11,
  PERSISTENT_LEAVES: 12,
  SPRUCE_WOOD: 13,
  ACACIA_WOOD: 14,
  JUNGLE_WOOD: 15,
  ACACIA_LEAVES: 16,
  JUNGLE_LEAVES: 17,
  CAMPFIRE: 18,
  TRAINING_DUMMY: 19,
  PLANKS: 20,
  COBBLESTONE: 21,
  THATCH: 22,
  MUD_BRICK: 23,
  HIDE: 24,
  BED: 25,
  CHEST: 26,
  TABLE: 27,
  BENCH: 28,
  WORKBENCH: 29,
  FARMLAND: 30,
  WHEAT: 31,
  BED_FOOT_EAST: 32,
  BED_FOOT_SOUTH: 33,
  BED_FOOT_WEST: 34,
  BED_HEAD_NORTH: 35,
  BED_HEAD_EAST: 36,
  BED_HEAD_SOUTH: 37,
  BED_HEAD_WEST: 38,
  TORCH: 39,
  LEGACY_SIGN: 40,
  LEGACY_WEAPON_RACK: 41,
  BARREL: 42,
  ALTAR: 43,
  TROUGH: 44,
  LEGACY_LANTERN: 45,
  SIGN_NORTH: 46,
  SIGN_EAST: 47,
  SIGN_SOUTH: 48,
  SIGN_WEST: 49,
  LANTERN_NORTH: 50,
  LANTERN_EAST: 51,
  LANTERN_SOUTH: 52,
  LANTERN_WEST: 53,
  WEAPON_RACK_NORTH: 54,
  WEAPON_RACK_EAST: 55,
  WEAPON_RACK_SOUTH: 56,
  WEAPON_RACK_WEST: 57,
  STICKS: 58,
  LOOSE_STONE: 59,
});

export const RenderLayer = Object.freeze({
  NONE: 'none',
  SOLID: 'solid',
  WATER: 'water',
});

export const Medium = Object.freeze({
  AIR: 'air',
  WATER: 'water',
});

const WALL_PROP_KINDS = Object.freeze({ SIGN: 'Sign', LANTERN: 'Lantern', WEAPON_RACK: 'Weapon Rack' });
const WALL_SIDES = Object.freeze(['NORTH', 'EAST', 'SOUTH', 'WEST']);
const WALL_PROP_NAMES = Object.freeze(Object.fromEntries(Object.entries(WALL_PROP_KINDS)
  .flatMap(([kind, name]) => WALL_SIDES.map((side) => [BlockType[`${kind}_${side}`], name]))));

const BLOCK_NAMES = Object.freeze({
  [BlockType.AIR]: 'Air',
  [BlockType.GRASS]: 'Grass',
  [BlockType.DIRT]: 'Dirt',
  [BlockType.STONE]: 'Stone',
  [BlockType.OAK_WOOD]: 'Oak Wood',
  [BlockType.OAK_LEAVES]: 'Oak Leaves',
  [BlockType.SAND]: 'Sand',
  [BlockType.SNOW]: 'Snow',
  [BlockType.WATER]: 'Water',
  [BlockType.ICE]: 'Ice',
  [BlockType.SPRUCE_LEAVES]: 'Spruce Leaves',
  [BlockType.CACTUS]: 'Cactus',
  [BlockType.PERSISTENT_LEAVES]: 'Oak Leaves',
  [BlockType.SPRUCE_WOOD]: 'Spruce Wood',
  [BlockType.ACACIA_WOOD]: 'Acacia Wood',
  [BlockType.JUNGLE_WOOD]: 'Jungle Wood',
  [BlockType.ACACIA_LEAVES]: 'Acacia Leaves',
  [BlockType.JUNGLE_LEAVES]: 'Jungle Leaves',
  [BlockType.CAMPFIRE]: 'Campfire',
  [BlockType.TRAINING_DUMMY]: 'Training Dummy',
  [BlockType.PLANKS]: 'Planks',
  [BlockType.COBBLESTONE]: 'Cobblestone',
  [BlockType.THATCH]: 'Thatch',
  [BlockType.MUD_BRICK]: 'Mud Brick',
  [BlockType.HIDE]: 'Hide',
  [BlockType.BED]: 'Bed',
  [BlockType.CHEST]: 'Chest',
  [BlockType.TABLE]: 'Table',
  [BlockType.BENCH]: 'Bench',
  [BlockType.WORKBENCH]: 'Workbench',
  [BlockType.FARMLAND]: 'Farmland',
  [BlockType.WHEAT]: 'Wheat',
  [BlockType.BED_FOOT_EAST]: 'Bed',
  [BlockType.BED_FOOT_SOUTH]: 'Bed',
  [BlockType.BED_FOOT_WEST]: 'Bed',
  [BlockType.BED_HEAD_NORTH]: 'Bed',
  [BlockType.BED_HEAD_EAST]: 'Bed',
  [BlockType.BED_HEAD_SOUTH]: 'Bed',
  [BlockType.BED_HEAD_WEST]: 'Bed',
  [BlockType.TORCH]: 'Torch',
  [BlockType.LEGACY_SIGN]: 'Sign',
  [BlockType.LEGACY_WEAPON_RACK]: 'Weapon Rack',
  [BlockType.BARREL]: 'Barrel',
  [BlockType.ALTAR]: 'Altar',
  [BlockType.TROUGH]: 'Trough',
  [BlockType.LEGACY_LANTERN]: 'Lantern',
  [BlockType.STICKS]: 'Sticks',
  [BlockType.LOOSE_STONE]: 'Loose Stone',
  ...WALL_PROP_NAMES,
});

const SOLID_BLOCK = Object.freeze({
  solid: true,
  targetable: true,
  opaque: true,
  replaceable: false,
  layer: RenderLayer.SOLID,
  medium: Medium.AIR,
});

const LEAVES_BLOCK = Object.freeze({ ...SOLID_BLOCK, opaque: false });
const FURNITURE_BLOCK = LEAVES_BLOCK;
const LOOSE_BLOCK = Object.freeze({ ...LEAVES_BLOCK, solid: false });

const BLOCK_PROPERTIES = Object.freeze({
  [BlockType.AIR]: Object.freeze({ ...SOLID_BLOCK, solid: false, targetable: false, opaque: false, replaceable: true, layer: RenderLayer.NONE }),
  [BlockType.STICKS]: LOOSE_BLOCK,
  [BlockType.LOOSE_STONE]: LOOSE_BLOCK,
  [BlockType.OAK_LEAVES]: LEAVES_BLOCK,
  [BlockType.SPRUCE_LEAVES]: LEAVES_BLOCK,
  [BlockType.ACACIA_LEAVES]: LEAVES_BLOCK,
  [BlockType.JUNGLE_LEAVES]: LEAVES_BLOCK,
  [BlockType.PERSISTENT_LEAVES]: LEAVES_BLOCK,
  [BlockType.WHEAT]: LEAVES_BLOCK,
  [BlockType.CHEST]: FURNITURE_BLOCK,
  [BlockType.TABLE]: FURNITURE_BLOCK,
  [BlockType.BENCH]: FURNITURE_BLOCK,
  [BlockType.BED]: FURNITURE_BLOCK,
  [BlockType.BED_FOOT_EAST]: FURNITURE_BLOCK,
  [BlockType.BED_FOOT_SOUTH]: FURNITURE_BLOCK,
  [BlockType.BED_FOOT_WEST]: FURNITURE_BLOCK,
  [BlockType.BED_HEAD_NORTH]: FURNITURE_BLOCK,
  [BlockType.BED_HEAD_EAST]: FURNITURE_BLOCK,
  [BlockType.BED_HEAD_SOUTH]: FURNITURE_BLOCK,
  [BlockType.BED_HEAD_WEST]: FURNITURE_BLOCK,
  [BlockType.TORCH]: FURNITURE_BLOCK,
  [BlockType.BARREL]: FURNITURE_BLOCK,
  [BlockType.ALTAR]: FURNITURE_BLOCK,
  [BlockType.TROUGH]: FURNITURE_BLOCK,
  ...Object.fromEntries(Object.keys(WALL_PROP_NAMES).map((type) => [type, FURNITURE_BLOCK])),
  [BlockType.WATER]: Object.freeze({
    solid: false,
    targetable: false,
    opaque: false,
    replaceable: true,
    layer: RenderLayer.WATER,
    medium: Medium.WATER,
  }),
});

export const PLACEABLE_BLOCKS = Object.freeze([
  BlockType.GRASS,
  BlockType.DIRT,
  BlockType.STONE,
  BlockType.OAK_WOOD,
  BlockType.SPRUCE_WOOD,
  BlockType.ACACIA_WOOD,
  BlockType.JUNGLE_WOOD,
  BlockType.PERSISTENT_LEAVES,
  BlockType.CAMPFIRE,
  BlockType.TRAINING_DUMMY,
  BlockType.PLANKS,
  BlockType.COBBLESTONE,
  BlockType.THATCH,
  BlockType.MUD_BRICK,
  BlockType.HIDE,
  BlockType.BED,
  BlockType.CHEST,
  BlockType.TABLE,
  BlockType.BENCH,
  BlockType.WORKBENCH,
]);

export const LOG_BLOCKS = new Set([BlockType.OAK_WOOD, BlockType.SPRUCE_WOOD, BlockType.ACACIA_WOOD, BlockType.JUNGLE_WOOD]);

function propertiesOf(type) {
  return BLOCK_PROPERTIES[type] ?? SOLID_BLOCK;
}

export function blockName(type) {
  return BLOCK_NAMES[type] ?? 'Unknown';
}

export function isSolidBlock(type) {
  return propertiesOf(type).solid;
}

export function isTargetableBlock(type) {
  return propertiesOf(type).targetable;
}

export function isOpaqueBlock(type) {
  return propertiesOf(type).opaque;
}

export function isReplaceableBlock(type) {
  return propertiesOf(type).replaceable;
}

export function renderLayerOf(type) {
  return propertiesOf(type).layer;
}

export function mediumOf(type) {
  return propertiesOf(type).medium;
}

export function isLogBlock(type) {
  return LOG_BLOCKS.has(type);
}
