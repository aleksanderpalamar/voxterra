import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Skill } from '../src/character/skills.js';
import { InfluenceApproach, Willingness } from '../src/social/influence.js';
import { InfluenceLockouts } from '../src/social/influenceLockouts.js';
import { ReputationScope, SocialDeed } from '../src/social/reputation.js';
import { ReputationLedger } from '../src/social/reputationLedger.js';
import { EncounterOutcome, SocialEncounters } from '../src/social/socialEncounter.js';
import { AFFILIATION, BARD, sequence, socialStats } from './socialFixtures.js';

const TARGET = Object.freeze({ id: 'npc-1', intelligence: 10, affiliation: AFFILIATION });
const PLAYER = Object.freeze({ subject: 'player', stats: BARD });

function encounters(...rolls) {
  const ledger = new ReputationLedger();
  const lockouts = new InfluenceLockouts();
  return { ledger, lockouts, social: new SocialEncounters({ roll: sequence(...rolls), ledger, lockouts }) };
}

function request(approach, willingness = Willingness.HESITANT) {
  return { id: 'discount', approach, willingness };
}

test('persuadir com sucesso agrada o NPC, o povoado e a facção', () => {
  const { social, ledger } = encounters(10);
  const result = social.influence(PLAYER, TARGET, request(InfluenceApproach.PERSUADE), 0);
  assert.equal(result.outcome, EncounterOutcome.COMPLIED);
  assert.equal(result.deed, SocialDeed.CHARMED);
  assert.equal(ledger.score('player', ReputationScope.NPC, 'npc-1'), 5);
  assert.equal(ledger.score('player', ReputationScope.SETTLEMENT, 'town-1'), 2);
});

test('falhar bloqueia o mesmo pedido por 24 horas sem rolar de novo', () => {
  const { social, ledger } = encounters(2);
  assert.equal(social.influence(PLAYER, TARGET, request(InfluenceApproach.PERSUADE), 0).outcome, EncounterOutcome.FAILED);
  assert.equal(ledger.score('player', ReputationScope.NPC, 'npc-1'), -1);
  const locked = social.influence(PLAYER, TARGET, request(InfluenceApproach.PERSUADE), 12);
  assert.deepEqual({ ...locked }, { outcome: EncounterOutcome.LOCKED_OUT, check: null, deed: null });
  assert.equal(ledger.score('player', ReputationScope.NPC, 'npc-1'), -1, 'bloqueio não mexe na reputação');
});

test('intimidar funciona mas custa reputação', () => {
  const intimidating = { subject: 'player', stats: socialStats({ charisma: 2, skills: [{ skill: Skill.INTIMIDATION, bonus: 4 }] }) };
  const { social, ledger } = encounters(12);
  const result = social.influence(intimidating, TARGET, request(InfluenceApproach.INTIMIDATE), 0);
  assert.equal(result.outcome, EncounterOutcome.COMPLIED);
  assert.equal(result.deed, SocialDeed.COERCED);
  assert.equal(ledger.score('player', ReputationScope.NPC, 'npc-1'), -8);
});

test('mentira bem-sucedida passa despercebida; mentira descoberta pesa', () => {
  const liar = { subject: 'player', stats: socialStats({ charisma: 2, skills: [{ skill: Skill.DECEPTION, bonus: 4 }] }) };
  const fooled = encounters(11);
  assert.equal(fooled.social.influence(liar, TARGET, request(InfluenceApproach.DECEIVE), 0).deed, SocialDeed.DECEIVED);
  assert.equal(fooled.ledger.score('player', ReputationScope.NPC, 'npc-1'), 0);
  const caught = encounters(3);
  assert.equal(caught.social.influence(liar, TARGET, request(InfluenceApproach.DECEIVE), 0).deed, SocialDeed.LIE_CAUGHT);
  assert.equal(caught.ledger.score('player', ReputationScope.NPC, 'npc-1'), -15);
});

test('a reputação acumulada muda a atitude e com ela a rolagem', () => {
  const { social, ledger } = encounters(4, 13, 4, 13);
  ledger.adjust('player', ReputationScope.NPC, 'npc-1', 30);
  assert.equal(social.influence(PLAYER, TARGET, request(InfluenceApproach.PERSUADE), 0).check.d20, 13, 'amigável: vantagem');
  ledger.adjust('player', ReputationScope.NPC, 'npc-1', -100);
  assert.equal(social.influence(PLAYER, TARGET, { ...request(InfluenceApproach.PERSUADE), id: 'passage' }, 0).check.d20, 4, 'hostil: desvantagem');
});

test('pedidos desejados ou repugnantes não rolam nem mudam a reputação', () => {
  const { social, ledger } = encounters();
  assert.equal(social.influence(PLAYER, TARGET, request(InfluenceApproach.PERSUADE, Willingness.WILLING), 0).outcome, EncounterOutcome.COMPLIED);
  assert.equal(social.influence(PLAYER, TARGET, request(InfluenceApproach.PERSUADE, Willingness.UNWILLING), 0).outcome, EncounterOutcome.REFUSED);
  assert.equal(ledger.toJSON().length, 0);
});
