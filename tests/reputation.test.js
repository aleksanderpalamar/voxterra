import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Attitude } from '../src/social/attitude.js';
import { REPUTATION_LIMIT, ReputationScope, SocialDeed, attitudeOf } from '../src/social/reputation.js';
import { ReputationLedger } from '../src/social/reputationLedger.js';
import { AFFILIATION } from './socialFixtures.js';

test('a reputação vira atitude do SRD por faixas', () => {
  assert.equal(attitudeOf(25), Attitude.FRIENDLY);
  assert.equal(attitudeOf(24), Attitude.INDIFFERENT);
  assert.equal(attitudeOf(0), Attitude.INDIFFERENT);
  assert.equal(attitudeOf(-24), Attitude.INDIFFERENT);
  assert.equal(attitudeOf(-25), Attitude.HOSTILE);
});

test('quem nunca interagiu começa indiferente, com reputação zero', () => {
  const ledger = new ReputationLedger();
  assert.equal(ledger.score('player', ReputationScope.FACTION, 'guild-1'), 0);
  assert.equal(attitudeOf(ledger.standing('player', AFFILIATION)), Attitude.INDIFFERENT);
});

test('a reputação fica entre -100 e 100', () => {
  const ledger = new ReputationLedger();
  assert.equal(ledger.adjust('player', ReputationScope.NPC, 'npc-1', 250), REPUTATION_LIMIT);
  assert.equal(ledger.adjust('player', ReputationScope.NPC, 'npc-1', -500), -REPUTATION_LIMIT);
});

test('um feito pesa no NPC, menos no povoado e menos ainda na facção', () => {
  const ledger = new ReputationLedger();
  ledger.record('player', AFFILIATION, SocialDeed.LIE_CAUGHT);
  assert.equal(ledger.score('player', ReputationScope.NPC, 'npc-1'), -15);
  assert.equal(ledger.score('player', ReputationScope.SETTLEMENT, 'town-1'), -5);
  assert.equal(ledger.score('player', ReputationScope.FACTION, 'guild-1'), -2);
  assert.equal(ledger.score('other', ReputationScope.NPC, 'npc-1'), 0, 'cada jogador tem a sua');
});

test('a fama coletiva alcança quem ainda não conhece o jogador', () => {
  const ledger = new ReputationLedger();
  ledger.adjust('player', ReputationScope.SETTLEMENT, 'town-1', 60);
  const stranger = { npcId: 'npc-9', settlementId: 'town-1', factionId: 'guild-1' };
  assert.equal(ledger.standing('player', stranger), 30);
  assert.equal(attitudeOf(ledger.standing('player', stranger)), Attitude.FRIENDLY);
  const outsider = { npcId: 'npc-8', settlementId: 'town-2', factionId: null };
  assert.equal(ledger.standing('player', outsider), 0);
});

test('a impressão pessoal pesa mais que a fama do povoado', () => {
  const ledger = new ReputationLedger();
  ledger.adjust('player', ReputationScope.SETTLEMENT, 'town-1', 40);
  ledger.adjust('player', ReputationScope.NPC, 'npc-1', -50);
  assert.equal(attitudeOf(ledger.standing('player', AFFILIATION)), Attitude.HOSTILE);
});

test('o livro de reputação sobrevive a salvar e carregar e ignora entradas inválidas', () => {
  const ledger = new ReputationLedger();
  ledger.record('player', AFFILIATION, SocialDeed.CHARMED);
  const restored = ReputationLedger.fromJSON(JSON.parse(JSON.stringify(ledger)));
  assert.deepEqual(restored.toJSON(), ledger.toJSON());
  const junk = [['nope', 3], [JSON.stringify(['p', 'kingdom', 'x']), 5], [JSON.stringify(['p', 'npc', 'a']), 'x'], 4];
  assert.equal(ReputationLedger.fromJSON(junk).toJSON().length, 0);
  assert.equal(ReputationLedger.fromJSON(undefined).toJSON().length, 0);
});
