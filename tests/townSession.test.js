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
import { createTownSession } from '../src/game/townWiring.js';
import { createBedRules } from '../src/game/bedRules.js';
import { BedOwnership } from '../src/survival/bedOwnership.js';
import { BlockType } from '../src/world/blockTypes.js';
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
  const { shelters: shelter } = createBedRules({ ownership: new BedOwnership(), memory, clock, builder, getBlock: () => BlockType.AIR });
  const inside = { x: settlement.position.x, y: 30, z: settlement.position.z };
  assert.equal(shelter(inside), false);
  town.conversationWith(agent).open(() => {});
  view.handlers.hire(Service.LODGING);
  assert.equal(shelter(inside), true);
  assert.equal(shelter({ x: inside.x + 500, z: inside.z }), false);
  clock.advance(25 * 60);
  assert.equal(shelter(inside), false);
});

test('o líder oferece mediação e intriga; mediar com sucesso muda a relação e entra na crônica', () => {
  const { town, agent, view, memory } = setup(Profession.LEADER);
  town.social.encounters.roll = () => 20;
  town.conversationWith(agent).open(() => {});
  const targets = view.models.at(-1).statecraft;
  assert.notEqual(targets.mediation, null);
  const before = memory.diplomacy.chronicle.length;
  view.handlers.mediate();
  assert.match(view.models.at(-1).log.at(-1), new RegExp(`Mediar com ${targets.mediation}: aceitou`));
  assert.equal(memory.diplomacy.chronicle.length, before + 1);
});

test('o painel de facções lista facções, relações e crônica; P volta ao jogo', () => {
  const { town } = setup(Profession.MERCHANT);
  town.player.position = { x: settlement.position.x, y: 40, z: settlement.position.z };
  const rendered = [];
  town.factionsView = { show() {}, hide() {}, render: (model) => rendered.push(model) };
  const panel = town.factionsPanel();
  panel.open();
  const model = rendered.at(-1);
  assert.ok(model.factions.length > 0);
  assert.ok(model.relations.length > 0);
  assert.match(model.factions[0].detail, /sede/);
  assert.equal(panel.key(KeyBinding.FACTIONS), ScreenExit.TO_GAME);
  assert.equal(panel.key(KeyBinding.ESCAPE), ScreenExit.TO_MENU);
});

test('uma cama posta fora dos povoados libera o descanso longo', () => {
  const { memory, clock } = setup(Profession.LEADER);
  const farX = settlement.position.x + 500;
  const bed = new Map([[`${farX},30,${settlement.position.z}`, BlockType.BED_FOOT_EAST], [`${farX + 1},30,${settlement.position.z}`, BlockType.BED_HEAD_EAST]]);
  const getBlock = (x, y, z) => bed.get(`${x},${y},${z}`) ?? BlockType.AIR;
  const { shelters } = createBedRules({ ownership: new BedOwnership(), memory, clock, builder, getBlock });
  assert.equal(shelters({ x: farX, y: 30, z: settlement.position.z }), true);
  assert.equal(shelters({ x: farX + 20, y: 30, z: settlement.position.z }), false);
});

test('ao abrir a conversa o morador cumprimenta conforme a espécie de quem chega', () => {
  const { town, agent, view } = setup(Profession.MERCHANT);
  town.conversationWith(agent).open(() => {});
  assert.equal(view.models.at(-1).log.length, 1);
  assert.match(view.models.at(-1).log[0], /^—/);
});
