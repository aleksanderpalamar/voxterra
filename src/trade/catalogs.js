import { Item } from '../inventory/items.js';
import { Profession } from '../society/professions.js';
import { priceOf } from './prices.js';

function wares(...items) {
  return Object.freeze(items);
}

export const CATALOGS = Object.freeze({
  [Profession.LEADER]: wares(),
  [Profession.GUARD]: wares(),
  [Profession.PRIEST]: wares(),
  [Profession.FARMER]: wares(Item.SHOVEL, Item.DIRT, Item.GRASS, Item.THATCH),
  [Profession.HERDER]: wares(Item.HIDE, Item.GRASS, Item.CHICKEN, Item.SHEEP, Item.COW, Item.WOOL, Item.MILK, Item.EGG),
  [Profession.WOODCUTTER]: wares(Item.AXE, Item.OAK_WOOD, Item.SPRUCE_WOOD, Item.PLANKS),
  [Profession.MINER]: wares(Item.PICKAXE, Item.STONE, Item.COBBLESTONE),
  [Profession.FISHER]: wares(Item.SAND),
  [Profession.HUNTER]: wares(Item.ARROWS, Item.LONGBOW, Item.HIDE),
  [Profession.FORAGER]: wares(Item.OAK_LEAVES),
  [Profession.ARTISAN]: wares(Item.AXE, Item.PICKAXE, Item.SHOVEL, Item.CAMPFIRE, Item.PLANKS, Item.MUD_BRICK, Item.TRAINING_DUMMY, Item.BED, Item.CHEST, Item.TABLE, Item.BENCH, Item.WORKBENCH),
  [Profession.MERCHANT]: wares(Item.AXE, Item.PICKAXE, Item.SHOVEL, Item.BAG, Item.LONGSWORD, Item.BATTLEAXE, Item.ARCANE_STAFF, Item.DRUIDIC_STAFF, Item.ARROWS, Item.CAMPFIRE),
});

const GENERAL_BUYERS = new Set([Profession.MERCHANT]);

export function waresOf(profession) {
  return CATALOGS[profession];
}

export function buysItem(profession, item) {
  if (priceOf(item) === null) return false;
  return GENERAL_BUYERS.has(profession) || CATALOGS[profession].includes(item);
}

export function isTrader(profession) {
  return CATALOGS[profession].length > 0;
}
