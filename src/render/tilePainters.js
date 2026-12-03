import {
  altarSidePainter, altarTopPainter, barrelSidePainter, barrelTopPainter, signPainter, torchSidePainter, torchTopPainter,
  lanternPainter, troughSidePainter, troughTopPainter, weaponRackPainter,
} from './villagePainters.js';
import { farmlandTopPainter, wheatSidePainter, wheatTopPainter } from './cropPainters.js';
import { createRandom } from '../core/random.js';
import { Tile, TILE_COUNT } from './blockTiles.js';
import { OPAQUE, TILE_SIZE } from './paintKit.js';
import {
  dirtPainter,
  grassSidePainter,
  grassTopPainter,
  icePainter,
  sandPainter,
  snowPainter,
  stonePainter,
  waterPainter,
} from './terrainPainters.js';
import {
  acaciaLeavesPainter,
  cactusSidePainter,
  cactusTopPainter,
  jungleLeavesPainter,
  oakLeavesPainter,
  spruceLeavesPainter,
} from './plantPainters.js';
import { Wood, barkPainter, ringsPainter } from './woodPainters.js';
import { campfireBottomPainter, campfireSidePainter, campfireTopPainter } from './campfirePainters.js';
import { dummyBottomPainter, dummySidePainter, dummyTopPainter } from './dummyPainters.js';
import { cobblestonePainter, hidePainter, mudBrickPainter, planksPainter, thatchPainter } from './buildingPainters.js';
import {
  bedSidePainter, bedHeadTopPainter, bedTopPainter, benchSidePainter, benchTopPainter, chestSidePainter, chestTopPainter,
  tableSidePainter, tableTopPainter, workbenchSidePainter, workbenchTopPainter,
} from './furniturePainters.js';

export { TILE_SIZE } from './paintKit.js';

const DEFAULT_TEXTURE_SEED = 1971;

const TILE_PAINTERS = Object.freeze({
  [Tile.GRASS_TOP]: grassTopPainter,
  [Tile.GRASS_SIDE]: grassSidePainter,
  [Tile.DIRT]: dirtPainter,
  [Tile.STONE]: stonePainter,
  [Tile.OAK_WOOD_SIDE]: barkPainter(Wood.OAK),
  [Tile.OAK_WOOD_TOP]: ringsPainter(Wood.OAK),
  [Tile.OAK_LEAVES]: oakLeavesPainter,
  [Tile.SAND]: sandPainter,
  [Tile.SNOW]: snowPainter,
  [Tile.WATER]: waterPainter,
  [Tile.ICE]: icePainter,
  [Tile.SPRUCE_LEAVES]: spruceLeavesPainter,
  [Tile.CACTUS_SIDE]: cactusSidePainter,
  [Tile.CACTUS_TOP]: cactusTopPainter,
  [Tile.SPRUCE_WOOD_SIDE]: barkPainter(Wood.SPRUCE),
  [Tile.SPRUCE_WOOD_TOP]: ringsPainter(Wood.SPRUCE),
  [Tile.ACACIA_WOOD_SIDE]: barkPainter(Wood.ACACIA),
  [Tile.ACACIA_WOOD_TOP]: ringsPainter(Wood.ACACIA),
  [Tile.JUNGLE_WOOD_SIDE]: barkPainter(Wood.JUNGLE),
  [Tile.JUNGLE_WOOD_TOP]: ringsPainter(Wood.JUNGLE),
  [Tile.ACACIA_LEAVES]: acaciaLeavesPainter,
  [Tile.JUNGLE_LEAVES]: jungleLeavesPainter,
  [Tile.CAMPFIRE_TOP]: campfireTopPainter,
  [Tile.CAMPFIRE_SIDE]: campfireSidePainter,
  [Tile.CAMPFIRE_BOTTOM]: campfireBottomPainter,
  [Tile.DUMMY_TOP]: dummyTopPainter,
  [Tile.DUMMY_SIDE]: dummySidePainter,
  [Tile.DUMMY_BOTTOM]: dummyBottomPainter,
  [Tile.PLANKS]: planksPainter,
  [Tile.COBBLESTONE]: cobblestonePainter,
  [Tile.THATCH]: thatchPainter,
  [Tile.MUD_BRICK]: mudBrickPainter,
  [Tile.HIDE]: hidePainter,
  [Tile.BED_TOP]: bedTopPainter,
  [Tile.BED_SIDE]: bedSidePainter,
  [Tile.CHEST_TOP]: chestTopPainter,
  [Tile.CHEST_SIDE]: chestSidePainter,
  [Tile.TABLE_TOP]: tableTopPainter,
  [Tile.TABLE_SIDE]: tableSidePainter,
  [Tile.BENCH_TOP]: benchTopPainter,
  [Tile.BENCH_SIDE]: benchSidePainter,
  [Tile.WORKBENCH_TOP]: workbenchTopPainter,
  [Tile.WORKBENCH_SIDE]: workbenchSidePainter,
  [Tile.FARMLAND_TOP]: farmlandTopPainter,
  [Tile.WHEAT_SIDE]: wheatSidePainter,
  [Tile.WHEAT_TOP]: wheatTopPainter,
  [Tile.BED_HEAD_TOP]: bedHeadTopPainter,
  [Tile.TORCH_SIDE]: torchSidePainter,
  [Tile.TORCH_TOP]: torchTopPainter,
  [Tile.SIGN]: signPainter,
  [Tile.WEAPON_RACK]: weaponRackPainter,
  [Tile.BARREL_SIDE]: barrelSidePainter,
  [Tile.BARREL_TOP]: barrelTopPainter,
  [Tile.ALTAR_TOP]: altarTopPainter,
  [Tile.ALTAR_SIDE]: altarSidePainter,
  [Tile.TROUGH_TOP]: troughTopPainter,
  [Tile.TROUGH_SIDE]: troughSidePainter,
  [Tile.LANTERN]: lanternPainter,
});

export function paintTile(tile, seed = DEFAULT_TEXTURE_SEED) {
  const createPainter = TILE_PAINTERS[tile];
  if (!createPainter) return null;
  const pixelAt = createPainter(createRandom(seed + tile * 7919));
  const pixels = new Uint8ClampedArray(TILE_SIZE * TILE_SIZE * 4);
  for (let y = 0; y < TILE_SIZE; y++) {
    for (let x = 0; x < TILE_SIZE; x++) {
      const [red, green, blue, alpha = OPAQUE] = pixelAt(x, y);
      pixels.set([red, green, blue, alpha], (y * TILE_SIZE + x) * 4);
    }
  }
  return pixels;
}

export function paintAllTiles(seed = DEFAULT_TEXTURE_SEED) {
  return Array.from({ length: TILE_COUNT }, (_, tile) => paintTile(tile, seed));
}
