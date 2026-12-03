import { Item } from '../inventory/items.js';
import { gold, silver } from './coins.js';

export const PriceSource = Object.freeze({
  SRD: 'srd',
  VOXTERRA: 'voxterra',
});

export const SALE_FRACTION = 1 / 2;

function srd(cost, per = 1) {
  return Object.freeze({ cost, per, source: PriceSource.SRD });
}

function voxterra(cost) {
  return Object.freeze({ cost, per: 1, source: PriceSource.VOXTERRA });
}

export const ITEM_PRICES = Object.freeze({
  [Item.LONGSWORD]: srd(gold(15)),
  [Item.BATTLEAXE]: srd(gold(10)),
  [Item.LONGBOW]: srd(gold(50)),
  [Item.ARROWS]: srd(gold(1), 20),
  [Item.ARCANE_STAFF]: srd(gold(5)),
  [Item.DRUIDIC_STAFF]: srd(gold(5)),
  [Item.BAG]: srd(gold(2)),
  [Item.CHEST]: srd(gold(5)),
  [Item.BED]: voxterra(gold(2)),
  [Item.TABLE]: voxterra(gold(1)),
  [Item.BENCH]: voxterra(silver(5)),
  [Item.WORKBENCH]: voxterra(gold(2)),
  [Item.HIDE]: voxterra(silver(2)),
  [Item.WHEAT]: srd(1),
  [Item.WOOL]: voxterra(silver(1)),
  [Item.MILK]: voxterra(2),
  [Item.EGG]: voxterra(1),
  [Item.CHICKEN]: srd(2),
  [Item.SHEEP]: srd(gold(2)),
  [Item.COW]: srd(gold(10)),
  [Item.THATCH]: voxterra(2),
  [Item.PLANKS]: voxterra(3),
  [Item.OAK_WOOD]: voxterra(5),
  [Item.SPRUCE_WOOD]: voxterra(5),
  [Item.ACACIA_WOOD]: voxterra(5),
  [Item.JUNGLE_WOOD]: voxterra(5),
  [Item.COBBLESTONE]: voxterra(2),
  [Item.MUD_BRICK]: voxterra(2),
  [Item.STONE]: voxterra(1),
  [Item.DIRT]: voxterra(1),
  [Item.GRASS]: voxterra(1),
  [Item.SAND]: voxterra(1),
  [Item.OAK_LEAVES]: voxterra(1),
  [Item.CAMPFIRE]: voxterra(silver(5)),
  [Item.TRAINING_DUMMY]: voxterra(gold(1)),
  [Item.PICKAXE]: srd(gold(2)),
  [Item.SHOVEL]: srd(gold(2)),
  [Item.AXE]: voxterra(gold(1)),
  [Item.STICK]: voxterra(1),
  [Item.LOOSE_STONE]: voxterra(1),
});

export function priceOf(item) {
  return ITEM_PRICES[item] ?? null;
}

export function unitCost(item) {
  const price = priceOf(item);
  return price === null ? null : price.cost / price.per;
}
