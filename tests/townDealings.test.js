import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';
import { Profession } from '../src/society/professions.js';
import { Attitude } from '../src/social/attitude.js';
import { InfluenceApproach, InfluenceOutcome } from '../src/social/influence.js';
import { EncounterOutcome } from '../src/social/socialEncounter.js';
import { InsightOutcome, SocialActions } from '../src/social/socialActions.js';
import { SocialMemory } from '../src/social/socialMemory.js';
import { ReputationScope } from '../src/social/reputation.js';
import { Favor } from '../src/trade/haggling.js';
import { TradeDesk, TradeOutcome } from '../src/trade/tradeDesk.js';
import { Service } from '../src/trade/services.js';
import { gold, purseValue, silver } from '../src/trade/coins.js';
import { BARD, AFFILIATION, sequence, socialStats } from './socialFixtures.js';

const NEUTRAL = Object.freeze({ attitude: Attitude.INDIFFERENT, favor: Favor.NONE });

function npc(profession, overrides = {}) {
  return { id: AFFILIATION.npcId, profession, intelligence: 10, affiliation: AFFILIATION, stats: socialStats(), ...overrides };
}

function goods(inventory, strength = 10) {
  return { transact: (exchange) => exchange({ inventory, strength }) };
}

function wallet(gp) {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.GOLD_PIECE, gp);
  return inventory;
}

test('comprar paga o preço, recebe o item e dá troco', () => {
  const inventory = wallet(20);
  const desk = new TradeDesk({ goods: goods(inventory), serviceUses: new SocialMemory().serviceUses });
  const result = desk.buy(npc(Profession.MERCHANT), Item.LONGSWORD, 1, NEUTRAL);
  assert.deepEqual({ ...result }, { outcome: TradeOutcome.DONE, price: gold(15) });
  assert.equal(inventory.count(Item.LONGSWORD), 1);
  assert.equal(purseValue(inventory), gold(5));
});

test('não se compra o que o morador não vende, nem sem dinheiro ou força', () => {
  const desk = new TradeDesk({ goods: goods(wallet(1)), serviceUses: new SocialMemory().serviceUses });
  assert.equal(desk.buy(npc(Profession.MINER), Item.LONGSWORD, 1, NEUTRAL).outcome, TradeOutcome.NOT_OFFERED);
  assert.equal(desk.buy(npc(Profession.MERCHANT), Item.LONGSWORD, 1, NEUTRAL).outcome, TradeOutcome.SHORT);
  const weak = new TradeDesk({ goods: goods(wallet(100), 0), serviceUses: new SocialMemory().serviceUses });
  assert.equal(weak.buy(npc(Profession.MINER), Item.STONE, 10, NEUTRAL).outcome, TradeOutcome.TOO_HEAVY);
});

test('vender entrega o item e recebe metade do preço; sem valor ou sem interesse, não há venda', () => {
  const inventory = wallet(0);
  inventory.add(Item.BATTLEAXE, 1);
  inventory.add(Item.STONE, 3);
  const desk = new TradeDesk({ goods: goods(inventory), serviceUses: new SocialMemory().serviceUses });
  assert.equal(desk.sell(npc(Profession.MINER), Item.BATTLEAXE, 1, NEUTRAL).outcome, TradeOutcome.NOT_WANTED);
  assert.equal(desk.sell(npc(Profession.MERCHANT), Item.BATTLEAXE, 1, NEUTRAL).outcome, TradeOutcome.DONE);
  assert.equal(purseValue(inventory), gold(5));
  assert.equal(inventory.count(Item.BATTLEAXE), 0);
  assert.equal(desk.sell(npc(Profession.MINER), Item.STONE, 1, NEUTRAL).outcome, TradeOutcome.WORTHLESS);
  assert.equal(desk.sell(npc(Profession.MERCHANT), Item.LONGBOW, 1, NEUTRAL).outcome, TradeOutcome.NOTHING_TO_SELL);
});

test('o sacerdote conjura Healing Word uma vez por dia (Divine Aid 1/Day)', () => {
  const memory = new SocialMemory();
  const desk = new TradeDesk({ goods: goods(wallet(120)), serviceUses: memory.serviceUses });
  const priest = npc(Profession.PRIEST);
  assert.equal(desk.hire(priest, Service.HEALING_WORD, NEUTRAL, 1).outcome, TradeOutcome.DONE);
  assert.equal(desk.hire(priest, Service.HEALING_WORD, NEUTRAL, 1).outcome, TradeOutcome.SOLD_OUT);
  assert.equal(desk.hire(priest, Service.HEALING_WORD, NEUTRAL, 2).outcome, TradeOutcome.DONE);
  assert.equal(desk.hire(npc(Profession.GUARD), Service.LODGING, NEUTRAL, 2).outcome, TradeOutcome.NOT_OFFERED);
  const lodging = desk.hire(npc(Profession.LEADER), Service.LODGING, NEUTRAL, 2);
  assert.deepEqual({ ...lodging }, { outcome: TradeOutcome.DONE, price: silver(5) });
});

test('pedir notícias sempre funciona; pedir desconto exige teste e, se passar, vale por 24 horas', () => {
  const memory = new SocialMemory();
  const actions = new SocialActions({ memory, roll: sequence(15), subject: 'player' });
  const target = npc(Profession.MERCHANT);
  assert.equal(actions.askNews(target, BARD, 10).outcome, InfluenceOutcome.COMPLIED);
  const asked = actions.askDiscount(target, BARD, InfluenceApproach.PERSUADE, 10);
  assert.equal(asked.outcome, InfluenceOutcome.COMPLIED);
  assert.equal(actions.favor(target, 33), Favor.DISCOUNT);
  assert.equal(actions.favor(target, 34), Favor.NONE);
  assert.ok(memory.ledger.score('player', ReputationScope.NPC, target.id) > 0);
});

test('falhar o pedido de desconto bloqueia a mesma tentativa por 24 horas', () => {
  const actions = new SocialActions({ memory: new SocialMemory(), roll: sequence(2), subject: 'player' });
  const target = npc(Profession.MERCHANT);
  assert.equal(actions.askDiscount(target, BARD, InfluenceApproach.INTIMIDATE, 0).outcome, InfluenceOutcome.FAILED);
  assert.equal(actions.askDiscount(target, BARD, InfluenceApproach.PERSUADE, 5).outcome, EncounterOutcome.LOCKED_OUT);
  assert.equal(actions.attitude(target), Attitude.INDIFFERENT);
});

test('Insight contra Deception revela as intenções; falhando, só se tenta de novo no dia seguinte', () => {
  const actions = new SocialActions({ memory: new SocialMemory(), roll: sequence(18, 5, 3, 12), subject: 'player' });
  const target = npc(Profession.MERCHANT);
  assert.equal(actions.readIntentions(target, BARD, 0).reading, InsightOutcome.REVEALED);
  assert.equal(actions.readIntentions(target, BARD, 1).reading, InsightOutcome.CONCEALED);
  assert.equal(actions.readIntentions(target, BARD, 2).reading, InsightOutcome.LOCKED_OUT);
});

test('a memória social (reputação, bloqueios, favores, usos e hospedagem) é salva e lida de volta', () => {
  const memory = new SocialMemory();
  memory.ledger.adjust('player', ReputationScope.NPC, 'npc-1', 12);
  memory.lockouts.lock('player', 'npc-1', 'discount', 5);
  memory.favors.grant('player', 'npc-2', Favor.DISCOUNT, 5);
  memory.serviceUses.record('npc-3', Service.HEALING_WORD, 2);
  memory.lodging.grant('s:0:0:1', 7);
  const restored = SocialMemory.fromJSON(JSON.parse(JSON.stringify(memory)));
  assert.equal(restored.ledger.score('player', ReputationScope.NPC, 'npc-1'), 12);
  assert.ok(restored.lockouts.isLocked('player', 'npc-1', 'discount', 6));
  assert.equal(restored.favors.active('player', 'npc-2', 6), Favor.DISCOUNT);
  assert.equal(restored.serviceUses.count('npc-3', Service.HEALING_WORD, 2), 1);
  assert.equal(restored.lodging.validAt(30), 's:0:0:1');
  assert.equal(restored.lodging.validAt(31), null);
  restored.prune(40, 3);
  assert.equal(restored.serviceUses.count('npc-3', Service.HEALING_WORD, 2), 0);
  assert.equal(restored.favors.active('player', 'npc-2', 6), Favor.NONE);
});

test('dados sociais corrompidos viram memória vazia, sem derrubar o save', () => {
  for (const broken of [null, 'x', { reputation: 'x', favors: [['a', ['bogus', 1]]], serviceUses: [['x', 0]], lodging: { until: 'x' } }]) {
    const memory = SocialMemory.fromJSON(broken);
    assert.equal(memory.ledger.toJSON().length, 0);
    assert.equal(memory.favors.toJSON().length, 0);
    assert.equal(memory.serviceUses.toJSON().length, 0);
    assert.equal(memory.lodging.validAt(0), null);
  }
});

test('quando o troco ocupa o último espaço, a compra não acontece e nada é cobrado', () => {
  const inventory = new Inventory();
  [[Item.GOLD_PIECE, 1], [Item.STONE, 1], [Item.SAND, 1], [Item.SNOW, 1]].forEach(([item, count]) => inventory.add(item, count));
  const desk = new TradeDesk({ goods: goods(inventory), serviceUses: new SocialMemory().serviceUses });
  const result = desk.buy(npc(Profession.WOODCUTTER), Item.PLANKS, 1, NEUTRAL);
  assert.equal(result.outcome, TradeOutcome.NO_ROOM);
  assert.equal(inventory.count(Item.GOLD_PIECE), 1);
  assert.equal(purseValue(inventory), gold(1));
});

test('comprar uma mochila sem ter uma a equipa e devolve os cinco espaços extras', () => {
  const inventory = new Inventory();
  [[Item.GOLD_PIECE, 3], [Item.STONE, 1], [Item.SAND, 1], [Item.SNOW, 1], [Item.DIRT, 1]].forEach(([item, count]) => inventory.add(item, count));
  const desk = new TradeDesk({ goods: goods(inventory), serviceUses: new SocialMemory().serviceUses });
  assert.equal(desk.buy(npc(Profession.MERCHANT), Item.BAG, 1, NEUTRAL).outcome, TradeOutcome.DONE);
  assert.equal(inventory.hasBag, true);
  assert.equal(inventory.capacity, 10);
  assert.equal(inventory.count(Item.BAG), 0);
  assert.equal(purseValue(inventory), gold(1));
});

test('quem já tem mochila não compra outra', () => {
  const inventory = wallet(5);
  const desk = new TradeDesk({ goods: goods(inventory), serviceUses: new SocialMemory().serviceUses });
  assert.equal(desk.buy(npc(Profession.MERCHANT), Item.BAG, 1, NEUTRAL).outcome, TradeOutcome.ALREADY_EQUIPPED);
  assert.equal(purseValue(inventory), gold(5));
});

test('um personagem novo compra a primeira ferramenta com o ouro inicial e ela já serve para coletar', () => {
  const inventory = wallet(8);
  const desk = new TradeDesk({ goods: goods(inventory), serviceUses: new SocialMemory().serviceUses });
  [Item.AXE, Item.PICKAXE, Item.SHOVEL].forEach((tool) => {
    const result = desk.buy(npc(Profession.MERCHANT), tool, 1, NEUTRAL);
    assert.equal(result.outcome, TradeOutcome.DONE, tool);
    assert.equal(inventory.count(tool), 1);
  });
  assert.ok(purseValue(inventory) > 0, 'sobra troco');
  assert.equal(desk.buy(npc(Profession.WOODCUTTER), Item.AXE, 1, NEUTRAL).outcome, TradeOutcome.DONE, 'o lenhador vende machado');
});
