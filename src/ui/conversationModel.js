import { SPECIES } from '../character/species.js';
import { ITEMS } from '../inventory/items.js';
import { CULTURES } from '../society/cultures.js';
import { PROFESSIONS } from '../society/professions.js';
import { buysItem, waresOf } from '../trade/catalogs.js';
import { Favor, buyPrice, sellPrice, servicePrice } from '../trade/haggling.js';
import { priceOf } from '../trade/prices.js';
import { servicesOf } from '../trade/services.js';
import { formatCoins } from '../hud/coinText.js';
import { isCoin } from '../trade/coins.js';
import { ATTITUDE_TEXT } from './conversationTexts.js';
import { KINSHIP_TEXT, TRUST_TEXT } from './greetingTexts.js';
import { Kinship } from '../society/kinship.js';

export function tradeBatch(item) {
  return priceOf(item)?.per ?? 1;
}

function offer(item, price, extra = {}) {
  return Object.freeze({ item, name: ITEMS[item].name, count: tradeBatch(item), price, priceText: formatCoins(price), ...extra });
}

function waresFor(npc, terms, purse) {
  return waresOf(npc.profession).map((item) => {
    const price = buyPrice(item, tradeBatch(item), terms);
    return offer(item, price, { affordable: price <= purse });
  });
}

function sellablesFor(npc, terms, carried) {
  return carried
    .filter(({ item, count }) => !isCoin(item) && buysItem(npc.profession, item) && count >= tradeBatch(item))
    .map(({ item, count }) => offer(item, sellPrice(item, tradeBatch(item), terms), { owned: count }))
    .filter(({ price }) => price > 0);
}

function servicesFor(npc, terms, purse) {
  return servicesOf(npc.profession).map((service) => {
    const price = servicePrice(service.cost, terms);
    return Object.freeze({ id: service.id, name: service.name, price, priceText: formatCoins(price), affordable: price <= purse });
  });
}

const THIEF_MARK = 'Ladrão';

function trustText(trust, thief) {
  if (thief) return THIEF_MARK;
  return trust === null ? null : TRUST_TEXT[trust];
}

function attitudeText({ attitude, kinship = Kinship.FAMILIAR, trust = null }, thief) {
  return [ATTITUDE_TEXT[attitude], KINSHIP_TEXT[kinship], trustText(trust, thief)].filter((part) => part !== null).join(' · ');
}

export function describeConversation({ npc, settlement, terms, purse, carried, log, statecraft = null, thief = false }) {
  const culture = CULTURES[settlement.culture];
  return Object.freeze({
    name: `${npc.name.given} ${npc.name.family}`,
    detail: `${PROFESSIONS[npc.profession].name} · ${SPECIES[npc.species].name} · ${settlement.name} (${culture.name})`,
    attitude: attitudeText(terms, thief),
    attitudeKey: terms.attitude,
    discounted: terms.favor !== Favor.NONE,
    purse: formatCoins(purse),
    wares: waresFor(npc, terms, purse),
    sellables: sellablesFor(npc, terms, carried),
    services: servicesFor(npc, terms, purse),
    log: Object.freeze([...log]),
    statecraft,
  });
}
