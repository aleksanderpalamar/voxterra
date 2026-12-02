import { Item } from '../inventory/items.js';
import { Activity } from './economy.js';
import { StatBlock } from './npcStatBlocks.js';

export const Profession = Object.freeze({
  LEADER: 'leader',
  GUARD: 'guard',
  PRIEST: 'priest',
  FARMER: 'farmer',
  HERDER: 'herder',
  WOODCUTTER: 'woodcutter',
  MINER: 'miner',
  FISHER: 'fisher',
  HUNTER: 'hunter',
  FORAGER: 'forager',
  ARTISAN: 'artisan',
  MERCHANT: 'merchant',
});

function profession(id, name, statBlock, activity, goods = []) {
  return Object.freeze({ id, name, statBlock, activity, goods: Object.freeze(goods) });
}

export const PROFESSIONS = Object.freeze({
  [Profession.LEADER]: profession(Profession.LEADER, 'Leader', StatBlock.NOBLE, null),
  [Profession.GUARD]: profession(Profession.GUARD, 'Guard', StatBlock.GUARD, null),
  [Profession.PRIEST]: profession(Profession.PRIEST, 'Priest', StatBlock.PRIEST_ACOLYTE, null),
  [Profession.FARMER]: profession(Profession.FARMER, 'Farmer', StatBlock.COMMONER, Activity.FARMING, [Item.DIRT]),
  [Profession.HERDER]: profession(Profession.HERDER, 'Herder', StatBlock.COMMONER, Activity.HERDING, [Item.GRASS]),
  [Profession.WOODCUTTER]: profession(Profession.WOODCUTTER, 'Woodcutter', StatBlock.COMMONER, Activity.LOGGING, [Item.OAK_WOOD]),
  [Profession.MINER]: profession(Profession.MINER, 'Miner', StatBlock.COMMONER, Activity.MINING, [Item.STONE]),
  [Profession.FISHER]: profession(Profession.FISHER, 'Fisher', StatBlock.COMMONER, Activity.FISHING),
  [Profession.HUNTER]: profession(Profession.HUNTER, 'Hunter', StatBlock.SCOUT, Activity.HUNTING, [Item.ARROWS]),
  [Profession.FORAGER]: profession(Profession.FORAGER, 'Forager', StatBlock.COMMONER, Activity.GATHERING, [Item.OAK_LEAVES]),
  [Profession.ARTISAN]: profession(Profession.ARTISAN, 'Artisan', StatBlock.COMMONER, Activity.CRAFTING, [Item.CAMPFIRE]),
  [Profession.MERCHANT]: profession(Profession.MERCHANT, 'Merchant', StatBlock.COMMONER, Activity.TRADE, [Item.BAG]),
});

const ACTIVITY_PROFESSIONS = Object.freeze(Object.fromEntries(
  Object.values(PROFESSIONS).filter((entry) => entry.activity !== null).map((entry) => [entry.activity, entry.id]),
));

export const GUARDS_PER_RESIDENTS = 8;
export const PRIEST_POPULATION = 12;

export function professionOfActivity(activity) {
  return ACTIVITY_PROFESSIONS[activity];
}

function civicRoles(population) {
  const guards = Math.max(1, Math.floor(population / GUARDS_PER_RESIDENTS));
  const roles = [Profession.LEADER, ...Array(guards).fill(Profession.GUARD)];
  if (population >= PRIEST_POPULATION) roles.push(Profession.PRIEST);
  return roles;
}

export function professionAt(settlement, index) {
  const civic = civicRoles(settlement.population);
  if (index < civic.length) return civic[index];
  const trades = settlement.activities;
  return professionOfActivity(trades[(index - civic.length) % trades.length]);
}
