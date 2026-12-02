import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';
import { Profession } from '../src/society/professions.js';
import { SocialMemory } from '../src/social/socialMemory.js';
import { Engagement } from '../src/npc/residentAgent.js';
import { Service } from '../src/trade/services.js';
import { ScreenExit } from '../src/game/screenOverlay.js';
import { KeyBinding } from '../src/input/keyBindings.js';
import { createTownSession, lodgingShelter } from '../src/game/townWiring.js';
import { WorldClock } from '../src/time/worldClock.js';
import { socialStats } from './socialFixtures.js';

const generator = new ChunkGenerator(12345, 64);
const builder = generator.settlements;
const settlement = [0, -1, 1].flatMap((x) => builder.atlas.region(x, 0).settlements)[0];

function fakeView() {
  return { shown: false, models: [], show() { this.shown = true; this.handlers = arguments[0]; }, hide() { this.shown = false; }, render(model) { this.models.push(model); } };
}

function setup(profession, gp = 20) {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.GOLD_PIECE, gp);
  const session = {
    inventory,
    count: (item) => inventory.count(item),
    transact: (exchange) => exchange({ inventory, strength: 10 }),
  };
  const healed = [];
  const memory = new SocialMemory();
  const clock = new WorldClock();
  const view = fakeView();
  const town = createTownSession({
    memory, clock, builder, inventory: session, player: { position: { x: 0, y: 0, z: 0 } }, roll: () => 3,
    characterSession: { stats: socialStats(), heal: (amount) => { healed.push(amount); return amount; } },
    document: null, requireElement: () => null, createIcon: () => null,
  });
  town.view = view;
  const npc = { ...builder.atlas.resident(settlement, 0), profession };
  const agent = { npc, settlementId: settlement.id, engagement: Engagement.FREE, engage() { this.engagement = Engagement.TALKING; }, release() { this.engagement = Engagement.FREE; } };
  return { town, agent, view, healed, memory, clock, inventory };
}

test('abrir a conversa prende o morador; E fecha para o jogo e Esc vai ao menu', () => {
  const { town, agent, view } = setup(Profession.MERCHANT);
  assert.equal(town.conversationWith(null), null);
  const overlay = town.conversationWith(agent);
  overlay.open(() => {});
  assert.equal(agent.engagement, Engagement.TALKING);
  assert.ok(view.shown && view.models.length === 1);
  assert.equal(overlay.key(KeyBinding.TALK), ScreenExit.TO_GAME);
  assert.equal(overlay.key(KeyBinding.ESCAPE), ScreenExit.TO_MENU);
  assert.equal(overlay.key('KeyW'), ScreenExit.STAY);
  overlay.close();
  assert.equal(agent.engagement, Engagement.FREE);
});

test('comprar pela tela gasta moedas e registra o resultado', () => {
  const { town, agent, view, inventory } = setup(Profession.MERCHANT);
  const overlay = town.conversationWith(agent);
  overlay.open(() => {});
  view.handlers.buy(Item.LONGSWORD);
  assert.equal(inventory.count(Item.LONGSWORD), 1);
  assert.match(view.models.at(-1).log.at(-1), /Comprou Longsword por 15 GP/);
});

test('Healing Word cura 2d4 + 2 e só uma vez por dia', () => {
  const { town, agent, view, healed } = setup(Profession.PRIEST, 120);
  const overlay = town.conversationWith(agent);
  overlay.open(() => {});
  view.handlers.hire(Service.HEALING_WORD);
  view.handlers.hire(Service.HEALING_WORD);
  assert.deepEqual(healed, [8]);
  assert.match(view.models.at(-1).log.at(-1), /Volte amanhã/);
});

test('a hospedagem libera o descanso longo dentro do povoado por 24 horas', () => {
  const { town, agent, view, memory, clock } = setup(Profession.LEADER);
  const shelter = lodgingShelter({ memory, clock, builder });
  const inside = { x: settlement.position.x, z: settlement.position.z };
  assert.equal(shelter(inside), false);
  town.conversationWith(agent).open(() => {});
  view.handlers.hire(Service.LODGING);
  assert.equal(shelter(inside), true);
  assert.equal(shelter({ x: inside.x + 500, z: inside.z }), false);
  clock.advance(25 * 60);
  assert.equal(shelter(inside), false);
});
