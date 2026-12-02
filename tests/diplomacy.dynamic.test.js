import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { DiplomaticEvent } from '../src/social/factionRelations.js';
import { DiplomaticState } from '../src/social/diplomacy.js';
import { InfluenceOutcome } from '../src/social/influence.js';
import { SocialMemory } from '../src/social/socialMemory.js';
import { SocialActions } from '../src/social/socialActions.js';
import { Goal } from '../src/society/factions.js';
import { dailyEvent, driftToward, eventChances } from '../src/society/diplomaticCalendar.js';
import { MAX_CATCH_UP_DAYS, TIME_PASSING, WorldDiplomacy } from '../src/society/worldDiplomacy.js';
import { Intervention, Statecraft } from '../src/society/statecraft.js';
import { initialRelation } from '../src/society/initialRelations.js';
import { sequence, socialStats } from './socialFixtures.js';

const SEED = 12345;
const generator = new ChunkGenerator(SEED, 64);
const atlas = generator.settlements.atlas;
const world = { seed: SEED, atlas };

function faction(id, goals, resources) {
  return { id, goals, resources };
}

test('as chances diárias seguem objetivos e recursos das facções', () => {
  const traders = eventChances(faction('a', [Goal.TRADE], { wood: 1 }), faction('b', [], { stone: 1 }));
  const rivals = eventChances(faction('a', [Goal.EXPANSION], { wood: 1, stone: 1 }), faction('b', [Goal.EXPANSION], { wood: 1, stone: 1 }));
  const chance = (list, event) => list.find(([name]) => name === event)[1];
  assert.ok(chance(traders, DiplomaticEvent.TRADE) > chance(rivals, DiplomaticEvent.TRADE));
  assert.ok(chance(rivals, DiplomaticEvent.RESOURCE_SCARCITY) > 0);
  assert.ok(chance(rivals, DiplomaticEvent.TERRITORIAL_DISPUTE) > chance(traders, DiplomaticEvent.TERRITORIAL_DISPUTE));
  assert.equal(chance(traders, DiplomaticEvent.RESOURCE_SCARCITY), 0);
});

test('o evento do dia é determinístico pela seed, pelo dia e pelo par, em qualquer ordem', () => {
  const a = faction('f:0:0:x', [Goal.TRADE], { wood: 1 });
  const b = faction('f:1:0:y', [Goal.EXPANSION], { wood: 1, stone: 1 });
  const days = Array.from({ length: 200 }, (_, day) => dailyEvent(SEED, a, b, day));
  assert.deepEqual(days, Array.from({ length: 200 }, (_, day) => dailyEvent(SEED, b, a, day)));
  assert.ok(days.some((event) => event !== null) && days.some((event) => event === null));
});

test('sem eventos, a relação volta aos poucos ao ponto de partida', () => {
  assert.equal(driftToward(10, 0), -1);
  assert.equal(driftToward(-30, -28), 1);
  assert.equal(driftToward(5, 5), 0);
});

function introduced() {
  const diplomacy = new WorldDiplomacy();
  diplomacy.introduce(atlas, 0, 0);
  return diplomacy;
}

test('passar os dias aplica eventos às facções conhecidas e anota as mudanças na crônica', () => {
  const diplomacy = introduced();
  assert.ok(diplomacy.pairs().length > 0);
  diplomacy.catchUp(world, 1);
  assert.equal(diplomacy.chronicle.length, 0);
  diplomacy.catchUp(world, 40);
  assert.ok(diplomacy.chronicle.length > 0);
  diplomacy.chronicle.forEach((entry) => assert.ok(entry.day >= 2 && entry.day <= 40));
  diplomacy.chronicle.forEach((entry) => assert.notEqual(entry.from, entry.to, 'a crônica só guarda mudanças de estado'));
  const twin = introduced();
  twin.catchUp(world, 1);
  twin.catchUp(world, 40);
  assert.deepEqual(twin.toJSON(), diplomacy.toJSON());
});

test('uma ausência longa só simula os últimos dias', () => {
  const diplomacy = introduced();
  diplomacy.catchUp(world, 1);
  diplomacy.catchUp(world, 500);
  assert.ok(diplomacy.chronicle.every((entry) => entry.day > 500 - MAX_CATCH_UP_DAYS));
  assert.equal(diplomacy.lastDay, 500);
});

test('a diplomacia é salva com a memória social', () => {
  const memory = new SocialMemory({ diplomacy: introduced() });
  memory.diplomacy.catchUp(world, 1);
  memory.diplomacy.catchUp(world, 30);
  const restored = SocialMemory.fromJSON(JSON.parse(JSON.stringify(memory)));
  assert.deepEqual(restored.diplomacy.toJSON(), memory.diplomacy.toJSON());
  assert.equal(SocialMemory.fromJSON({ diplomacy: { chronicle: [{ day: 'x' }], lastDay: 'y' } }).diplomacy.lastDay, null);
});

function statecraft(roll) {
  const memory = new SocialMemory();
  const social = new SocialActions({ memory, roll, subject: 'player' });
  const craft = new Statecraft({ diplomacy: memory.diplomacy, seed: SEED, atlas, social });
  craft.update({ x: 10, z: 10 }, 1);
  return { craft, memory };
}

function leaderOf(craft) {
  const [firstId] = craft.diplomacy.pairs()[0];
  const owner = atlas.factionById(firstId);
  const seat = atlas.settlement(owner.territory.seat);
  return atlas.resident(seat, 0);
}

test('mediar com sucesso aproxima a facção do líder da facção com que ele se dá pior', () => {
  const { craft } = statecraft(sequence(20));
  const leader = leaderOf(craft);
  const target = craft.mediationTarget(leader.affiliation.factionId);
  assert.notEqual(target, null);
  const before = target.relation.score;
  const outcome = craft.intervene(Intervention.MEDIATION, leader, socialStats({ charisma: 3 }), 10, 1);
  assert.equal(outcome.result.outcome, InfluenceOutcome.COMPLIED);
  assert.equal(outcome.target.id, target.faction.id);
  assert.equal(craft.diplomacy.relations.between(leader.affiliation.factionId, target.faction.id).score, before + 8);
  assert.equal(craft.diplomacy.chronicle.at(-1).event, DiplomaticEvent.PLAYER_MEDIATION);
});

test('intriga que falha não muda a diplomacia e bloqueia nova tentativa', () => {
  const { craft } = statecraft(sequence(1));
  const leader = leaderOf(craft);
  assert.notEqual(craft.intrigueTarget(leader.affiliation.factionId), null);
  const before = craft.diplomacy.toJSON();
  const outcome = craft.intervene(Intervention.INTRIGUE, leader, socialStats(), 10, 1);
  assert.equal(outcome.result.outcome, InfluenceOutcome.FAILED);
  assert.equal(outcome.change, null);
  assert.deepEqual(craft.diplomacy.toJSON().relations, before.relations);
  assert.equal(craft.intervene(Intervention.INTRIGUE, leader, socialStats(), 11, 1).result.outcome, 'locked-out');
});

test('o ponto de partida da deriva é a relação inicial gerada pela seed', () => {
  const diplomacy = introduced();
  const [firstId, secondId] = diplomacy.pairs()[0];
  const baseline = initialRelation(SEED, atlas.factionById(firstId), atlas.factionById(secondId));
  assert.equal(diplomacy.relations.between(firstId, secondId).score, baseline);
  assert.ok(Object.values(DiplomaticState).includes(diplomacy.relations.between(firstId, secondId).state));
  assert.equal(typeof TIME_PASSING, 'string');
});
