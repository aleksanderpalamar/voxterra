import { BlockType } from '../world/blockTypes.js';
import { WALL_PROP_BLOCKS, WallProp, wallPropOf } from '../world/wallProps.js';
import { FaceDirection } from './faceDefinitions.js';
import { tileUvRect } from './atlasLayout.js';
import { BED_PART_BLOCKS, BedPart, bedPartOf } from '../world/beds.js';

export const Tile = Object.freeze({
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  STONE: 3,
  OAK_WOOD_SIDE: 4,
  OAK_WOOD_TOP: 5,
  OAK_LEAVES: 6,
  SAND: 7,
  SNOW: 8,
  WATER: 9,
  ICE: 10,
  SPRUCE_LEAVES: 11,
  CACTUS_SIDE: 12,
  CACTUS_TOP: 13,
  SPRUCE_WOOD_SIDE: 14,
  SPRUCE_WOOD_TOP: 15,
  ACACIA_WOOD_SIDE: 16,
  ACACIA_WOOD_TOP: 17,
  JUNGLE_WOOD_SIDE: 18,
  JUNGLE_WOOD_TOP: 19,
  ACACIA_LEAVES: 20,
  JUNGLE_LEAVES: 21,
  CAMPFIRE_TOP: 22,
  CAMPFIRE_SIDE: 23,
  CAMPFIRE_BOTTOM: 24,
  DUMMY_TOP: 25,
  DUMMY_SIDE: 26,
  DUMMY_BOTTOM: 27,
  PLANKS: 28,
  COBBLESTONE: 29,
  THATCH: 30,
  MUD_BRICK: 31,
  HIDE: 32,
  BED_TOP: 33,
  BED_SIDE: 34,
  CHEST_TOP: 35,
  CHEST_SIDE: 36,
  TABLE_TOP: 37,
  TABLE_SIDE: 38,
  BENCH_TOP: 39,
  BENCH_SIDE: 40,
  WORKBENCH_TOP: 41,
  WORKBENCH_SIDE: 42,
  FARMLAND_TOP: 43,
  WHEAT_SIDE: 44,
  WHEAT_TOP: 45,
  BED_HEAD_TOP: 46,
  TORCH_SIDE: 47,
  TORCH_TOP: 48,
  SIGN: 49,
  WEAPON_RACK: 50,
  BARREL_SIDE: 51,
  BARREL_TOP: 52,
  ALTAR_TOP: 53,
  ALTAR_SIDE: 54,
  TROUGH_TOP: 55,
  TROUGH_SIDE: 56,
  LANTERN: 57,
});

export const TILE_COUNT = Object.keys(Tile).length;


function uniformTiles(tile) {
  return Object.freeze({ top: tile, bottom: tile, side: tile });
}

function pillarTiles(end, side) {
  return Object.freeze({ top: end, bottom: end, side });
}

const BLOCK_TILES = Object.freeze({
  [BlockType.GRASS]: Object.freeze({ top: Tile.GRASS_TOP, bottom: Tile.DIRT, side: Tile.GRASS_SIDE }),
  [BlockType.DIRT]: uniformTiles(Tile.DIRT),
  [BlockType.STONE]: uniformTiles(Tile.STONE),
  [BlockType.OAK_WOOD]: pillarTiles(Tile.OAK_WOOD_TOP, Tile.OAK_WOOD_SIDE),
  [BlockType.SPRUCE_WOOD]: pillarTiles(Tile.SPRUCE_WOOD_TOP, Tile.SPRUCE_WOOD_SIDE),
  [BlockType.ACACIA_WOOD]: pillarTiles(Tile.ACACIA_WOOD_TOP, Tile.ACACIA_WOOD_SIDE),
  [BlockType.JUNGLE_WOOD]: pillarTiles(Tile.JUNGLE_WOOD_TOP, Tile.JUNGLE_WOOD_SIDE),
  [BlockType.OAK_LEAVES]: uniformTiles(Tile.OAK_LEAVES),
  [BlockType.PERSISTENT_LEAVES]: uniformTiles(Tile.OAK_LEAVES),
  [BlockType.SAND]: uniformTiles(Tile.SAND),
  [BlockType.SNOW]: uniformTiles(Tile.SNOW),
  [BlockType.WATER]: uniformTiles(Tile.WATER),
  [BlockType.ICE]: uniformTiles(Tile.ICE),
  [BlockType.SPRUCE_LEAVES]: uniformTiles(Tile.SPRUCE_LEAVES),
  [BlockType.ACACIA_LEAVES]: uniformTiles(Tile.ACACIA_LEAVES),
  [BlockType.JUNGLE_LEAVES]: uniformTiles(Tile.JUNGLE_LEAVES),
  [BlockType.CACTUS]: pillarTiles(Tile.CACTUS_TOP, Tile.CACTUS_SIDE),
  [BlockType.CAMPFIRE]: Object.freeze({ top: Tile.CAMPFIRE_TOP, bottom: Tile.CAMPFIRE_BOTTOM, side: Tile.CAMPFIRE_SIDE }),
  [BlockType.TRAINING_DUMMY]: Object.freeze({ top: Tile.DUMMY_TOP, bottom: Tile.DUMMY_BOTTOM, side: Tile.DUMMY_SIDE }),
  [BlockType.PLANKS]: uniformTiles(Tile.PLANKS),
  [BlockType.COBBLESTONE]: uniformTiles(Tile.COBBLESTONE),
  [BlockType.THATCH]: uniformTiles(Tile.THATCH),
  [BlockType.MUD_BRICK]: uniformTiles(Tile.MUD_BRICK),
  [BlockType.HIDE]: uniformTiles(Tile.HIDE),
  [BlockType.CHEST]: Object.freeze({ top: Tile.CHEST_TOP, bottom: Tile.PLANKS, side: Tile.CHEST_SIDE }),
  [BlockType.TABLE]: Object.freeze({ top: Tile.TABLE_TOP, bottom: Tile.PLANKS, side: Tile.TABLE_SIDE }),
  [BlockType.BENCH]: Object.freeze({ top: Tile.BENCH_TOP, bottom: Tile.PLANKS, side: Tile.BENCH_SIDE }),
  [BlockType.WORKBENCH]: Object.freeze({ top: Tile.WORKBENCH_TOP, bottom: Tile.PLANKS, side: Tile.WORKBENCH_SIDE }),
  [BlockType.FARMLAND]: Object.freeze({ top: Tile.FARMLAND_TOP, bottom: Tile.DIRT, side: Tile.DIRT }),
  [BlockType.WHEAT]: Object.freeze({ top: Tile.WHEAT_TOP, bottom: Tile.WHEAT_TOP, side: Tile.WHEAT_SIDE }),
  [BlockType.TORCH]: Object.freeze({ top: Tile.TORCH_TOP, bottom: Tile.PLANKS, side: Tile.TORCH_SIDE }),
  [BlockType.LEGACY_SIGN]: Object.freeze({ top: Tile.PLANKS, bottom: Tile.PLANKS, side: Tile.SIGN }),
  [BlockType.LEGACY_WEAPON_RACK]: Object.freeze({ top: Tile.PLANKS, bottom: Tile.PLANKS, side: Tile.WEAPON_RACK }),
  [BlockType.BARREL]: Object.freeze({ top: Tile.BARREL_TOP, bottom: Tile.BARREL_TOP, side: Tile.BARREL_SIDE }),
  [BlockType.ALTAR]: Object.freeze({ top: Tile.ALTAR_TOP, bottom: Tile.ALTAR_SIDE, side: Tile.ALTAR_SIDE }),
  [BlockType.LEGACY_LANTERN]: Object.freeze({ top: Tile.PLANKS, bottom: Tile.PLANKS, side: Tile.LANTERN }),
  [BlockType.TROUGH]: Object.freeze({ top: Tile.TROUGH_TOP, bottom: Tile.TROUGH_SIDE, side: Tile.TROUGH_SIDE }),
});

const BED_TILES = Object.freeze({
  [BedPart.FOOT]: Object.freeze({ top: Tile.BED_TOP, bottom: Tile.PLANKS, side: Tile.BED_SIDE }),
  [BedPart.HEAD]: Object.freeze({ top: Tile.BED_HEAD_TOP, bottom: Tile.PLANKS, side: Tile.BED_SIDE }),
});

const WALL_PROP_TILES = Object.freeze({
  [WallProp.SIGN]: uniformTiles(Tile.SIGN),
  [WallProp.LANTERN]: Object.freeze({ top: Tile.PLANKS, bottom: Tile.PLANKS, side: Tile.LANTERN }),
  [WallProp.WEAPON_RACK]: uniformTiles(Tile.WEAPON_RACK),
});

const ALL_TILES = Object.freeze({
  ...BLOCK_TILES,
  ...Object.fromEntries(WALL_PROP_BLOCKS.map((block) => [block, WALL_PROP_TILES[wallPropOf(block).prop]])),
  ...Object.fromEntries(BED_PART_BLOCKS.map((block) => [block, BED_TILES[bedPartOf(block).part]])),
});

const MISSING_TILES = uniformTiles(Tile.STONE);

export function tileFor(blockType, direction) {
  const tiles = ALL_TILES[blockType] ?? MISSING_TILES;
  switch (direction) {
    case FaceDirection.TOP:
      return tiles.top;
    case FaceDirection.BOTTOM:
      return tiles.bottom;
    default:
      return tiles.side;
  }
}

export function createTileUvLookup() {
  const cache = new Map();
  return (blockType, direction) => {
    const tile = tileFor(blockType, direction);
    if (!cache.has(tile)) cache.set(tile, tileUvRect(tile, TILE_COUNT));
    return cache.get(tile);
  };
}
