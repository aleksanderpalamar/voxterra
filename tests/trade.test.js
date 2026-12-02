import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Inventory } from '../src/inventory/inventory.js';
import { ITEMS, Item } from '../src/inventory/items.js';
import { Profession } from '../src/society/professions.js';
import { Attitude } from '../src/social/attitude.js';
import { coinsFor, gold, isCoin, purseValue, silver } from '../src/trade/coins.js';
import { PaymentOutcome, pay, receive } from '../src/trade/purse.js';
import { PriceSource, ITEM_PRICES, unitCost } from '../src/trade/prices.js';
import { Favor, buyPrice, sellPrice, servicePrice } from '../src/trade/haggling.js';
import { CATALOGS, buysItem, isTrader } from '../src/trade/catalogs.js';
import { SERVICES, Service, healingWordAmount, servicesOf } from '../src/trade/services.js';

const NEUTRAL = Object.freeze({ attitude: Attitude.INDIFFERENT, favor: Favor.NONE });

function purse(gp, sp = 0, cp = 0, extra = []) {
  const inventory = new Inventory();
  [[Item.GOLD_PIECE, gp], [Item.SILVER_PIECE, sp], [Item.COPPER_PIECE, cp], ...extra].forEach(([item, count]) => count > 0 && inventory.add(item, count));
  return inventory;
}

test('as moedas valem como no SRD: 1 GP = 10 SP = 100 CP', () => {
  assert.equal(purseValue(purse(2, 3, 4)), 234);
  assert.deepEqual(coinsFor(234), [{ item: Item.GOLD_PIECE, count: 2 }, { item: Item.SILVER_PIECE, count: 3 }, { item: Item.COPPER_PIECE, count: 4 }]);
  assert.deepEqual(coinsFor(0), []);
  assert.ok(isCoin(Item.SILVER_PIECE) && !isCoin(Item.STONE));
});

test('pagar tira o valor e devolve o troco nas moedas maiores', () => {
  const inventory = purse(1);
  assert.equal(pay(inventory, 37), PaymentOutcome.DONE);
  assert.equal(purseValue(inventory), 63);
  assert.equal(inventory.count(Item.SILVER_PIECE), 6);
  assert.equal(inventory.count(Item.COPPER_PIECE), 3);
});

test('sem dinheiro bastante, nada muda', () => {
  const inventory = purse(0, 4);
  assert.equal(pay(inventory, 41), PaymentOutcome.SHORT);
  assert.equal(inventory.count(Item.SILVER_PIECE), 4);
});

test('sem espaço para o troco, o pagamento não acontece', () => {
  const inventory = purse(1, 0, 0, [[Item.STONE, 32], [Item.DIRT, 32], [Item.SAND, 32], [Item.SNOW, 32]]);
  assert.equal(pay(inventory, 37), PaymentOutcome.NO_ROOM);
  assert.equal(inventory.count(Item.GOLD_PIECE), 1);
  assert.equal(receive(purse(0), 5), PaymentOutcome.DONE);
});

test('preços do SRD 5.2.1 e preços próprios do Voxterra ficam marcados', () => {
  assert.equal(unitCost(Item.LONGSWORD), gold(15));
  assert.equal(unitCost(Item.BATTLEAXE), gold(10));
  assert.equal(unitCost(Item.LONGBOW), gold(50));
  assert.equal(unitCost(Item.ARROWS), 5);
  assert.equal(unitCost(Item.BAG), gold(2));
  assert.equal(ITEM_PRICES[Item.ARCANE_STAFF].source, PriceSource.SRD);
  assert.equal(ITEM_PRICES[Item.PLANKS].source, PriceSource.VOXTERRA);
  Object.keys(ITEM_PRICES).forEach((item) => assert.ok(ITEMS[item] && !isCoin(item), item));
});

test('vender rende metade do custo (SRD); a atitude ajusta compra e venda', () => {
  assert.equal(buyPrice(Item.LONGSWORD, 1, NEUTRAL), gold(15));
  assert.equal(sellPrice(Item.LONGSWORD, 1, NEUTRAL), silver(75));
  assert.equal(buyPrice(Item.LONGSWORD, 1, { ...NEUTRAL, attitude: Attitude.FRIENDLY }), silver(135));
  assert.equal(buyPrice(Item.LONGSWORD, 1, { ...NEUTRAL, attitude: Attitude.HOSTILE }), 1875);
  assert.ok(sellPrice(Item.LONGSWORD, 1, { attitude: Attitude.HOSTILE }) < silver(75));
  assert.equal(buyPrice(Item.LONGSWORD, 1, { ...NEUTRAL, favor: Favor.DISCOUNT }), gold(12));
  assert.equal(buyPrice(Item.STONE, 1, NEUTRAL), 1);
  assert.equal(sellPrice(Item.STONE, 1, NEUTRAL), 0);
  assert.equal(servicePrice(silver(5), NEUTRAL), silver(5));
});

test('cada ofício vende o que produz; o mercador compra de tudo', () => {
  Object.values(Profession).forEach((profession) => assert.ok(Array.isArray(CATALOGS[profession]), profession));
  assert.ok(buysItem(Profession.MINER, Item.STONE));
  assert.ok(!buysItem(Profession.MINER, Item.LONGSWORD));
  assert.ok(buysItem(Profession.MERCHANT, Item.COBBLESTONE));
  assert.ok(!buysItem(Profession.MERCHANT, Item.GOLD_PIECE));
  assert.ok(!isTrader(Profession.GUARD) && isTrader(Profession.HUNTER));
});

test('serviços do SRD: hospedagem modesta com o líder e Healing Word com o sacerdote', () => {
  assert.deepEqual(servicesOf(Profession.LEADER), [SERVICES[Service.LODGING]]);
  assert.equal(SERVICES[Service.LODGING].cost, silver(5));
  assert.deepEqual(servicesOf(Profession.PRIEST), [SERVICES[Service.HEALING_WORD]]);
  assert.equal(SERVICES[Service.HEALING_WORD].cost, gold(50));
  assert.equal(SERVICES[Service.HEALING_WORD].usesPerDay, 1);
  assert.equal(healingWordAmount(() => 3), 8);
  assert.deepEqual(servicesOf(Profession.GUARD), []);
});
