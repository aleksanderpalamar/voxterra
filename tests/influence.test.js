import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Skill } from '../src/character/skills.js';
import { Luck, RollMode } from '../src/combat/rolls.js';
import { Attitude, influenceMode } from '../src/social/attitude.js';
import {
  APPROACH_SKILLS, InfluenceApproach, InfluenceOutcome, Willingness, influenceDC, resolveInfluence,
} from '../src/social/influence.js';
import { INFLUENCE_RETRY_HOURS, InfluenceLockouts } from '../src/social/influenceLockouts.js';
import { IntentReading, readIntentions } from '../src/social/insight.js';
import { BARD, sequence, socialStats } from './socialFixtures.js';

function hesitant(overrides = {}) {
  return {
    willingness: Willingness.HESITANT,
    approach: InfluenceApproach.PERSUADE,
    attitude: Attitude.INDIFFERENT,
    influencer: BARD,
    targetIntelligence: 10,
    ...overrides,
  };
}

test('atitude amigável dá vantagem e hostil dá desvantagem no teste de Influence', () => {
  assert.equal(influenceMode(Attitude.FRIENDLY), RollMode.ADVANTAGE);
  assert.equal(influenceMode(Attitude.INDIFFERENT), RollMode.NORMAL);
  assert.equal(influenceMode(Attitude.HOSTILE), RollMode.DISADVANTAGE);
});

test('a CD de Influence é 15 ou a Inteligência do alvo, o que for maior', () => {
  assert.equal(influenceDC(8), 15);
  assert.equal(influenceDC(15), 15);
  assert.equal(influenceDC(18), 18);
});

test('cada abordagem usa a perícia indicada pelo SRD', () => {
  assert.deepEqual(APPROACH_SKILLS, {
    deceive: Skill.DECEPTION, intimidate: Skill.INTIMIDATION, amuse: Skill.PERFORMANCE, persuade: Skill.PERSUASION,
  });
});

test('pedido desejado é atendido e pedido repugnante é recusado, sem teste', () => {
  const noDice = () => assert.fail('não deveria rolar');
  assert.deepEqual({ ...resolveInfluence(noDice, hesitant({ willingness: Willingness.WILLING })) },
    { outcome: InfluenceOutcome.COMPLIED, check: null });
  assert.deepEqual({ ...resolveInfluence(noDice, hesitant({ willingness: Willingness.UNWILLING })) },
    { outcome: InfluenceOutcome.REFUSED, check: null });
});

test('pedido hesitante rola a perícia contra a CD', () => {
  const success = resolveInfluence(sequence(10), hesitant());
  assert.equal(success.outcome, InfluenceOutcome.COMPLIED);
  assert.deepEqual({ ...success.check }, { d20: 10, total: 15, dc: 15, success: true });
  assert.equal(resolveInfluence(sequence(9), hesitant()).outcome, InfluenceOutcome.FAILED);
  assert.equal(resolveInfluence(sequence(12), hesitant({ targetIntelligence: 18 })).outcome, InfluenceOutcome.FAILED);
});

test('sem treino na perícia vale só o modificador do atributo', () => {
  const result = resolveInfluence(sequence(10), hesitant({ approach: InfluenceApproach.INTIMIDATE }));
  assert.equal(result.check.total, 13);
});

test('a atitude e o Luck entram na rolagem de Influence', () => {
  assert.equal(resolveInfluence(sequence(3, 12), hesitant({ attitude: Attitude.FRIENDLY })).check.d20, 12);
  assert.equal(resolveInfluence(sequence(3, 12), hesitant({ attitude: Attitude.HOSTILE })).check.d20, 3);
  const lucky = { ...BARD, luck: Luck.REROLL_ONES };
  assert.equal(resolveInfluence(sequence(1, 11), hesitant({ influencer: lucky })).check.d20, 11);
});

test('depois de falhar, o mesmo pedido ao mesmo alvo espera 24 horas', () => {
  const lockouts = new InfluenceLockouts();
  lockouts.lock('player', 'npc-1', 'discount', 5);
  assert.equal(lockouts.isLocked('player', 'npc-1', 'discount', 5 + INFLUENCE_RETRY_HOURS - 0.1), true);
  assert.equal(lockouts.isLocked('player', 'npc-1', 'discount', 5 + INFLUENCE_RETRY_HOURS), false);
  assert.equal(lockouts.isLocked('player', 'npc-1', 'passage', 6), false, 'outro pedido');
  assert.equal(lockouts.isLocked('player', 'npc-2', 'discount', 6), false, 'outro alvo');
  assert.equal(lockouts.isLocked('other', 'npc-1', 'discount', 6), false, 'outro jogador');
});

test('os bloqueios sobrevivem a salvar e carregar, e os vencidos são descartados', () => {
  const lockouts = new InfluenceLockouts();
  lockouts.lock('player', 'npc-1', 'discount', 0);
  lockouts.lock('player', 'npc-2', 'discount', 10);
  lockouts.prune(30);
  const restored = InfluenceLockouts.fromJSON(JSON.parse(JSON.stringify(lockouts)));
  assert.equal(restored.isLocked('player', 'npc-2', 'discount', 30), true);
  assert.equal(restored.toJSON().length, 1);
  assert.equal(InfluenceLockouts.fromJSON([['x', 'bad'], 7]).toJSON().length, 0);
  assert.equal(InfluenceLockouts.fromJSON(null).toJSON().length, 0);
});

test('Insight contra Deception revela intenções só quando vence a disputa', () => {
  const observer = socialStats({ wisdom: 2 });
  const liar = socialStats({ charisma: 1, skills: [{ skill: Skill.DECEPTION, bonus: 3 }] });
  assert.equal(readIntentions(sequence(12, 10), observer, liar).reading, IntentReading.REVEALED);
  assert.equal(readIntentions(sequence(11, 10), observer, liar).reading, IntentReading.CONCEALED, 'empate');
  assert.equal(readIntentions(sequence(5, 10), observer, liar).reading, IntentReading.CONCEALED);
});
