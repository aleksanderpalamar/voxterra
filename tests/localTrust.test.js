import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SocialMemory } from '../src/social/socialMemory.js';
import { ReputationScope, SocialDeed } from '../src/social/reputation.js';
import { TRUSTED_STANDING, Trust, localTrust } from '../src/social/localTrust.js';
import { commitTheft } from '../src/social/thefts.js';

const PLAYER = 'player';
const home = Object.freeze({ npcId: 'a:1', settlementId: 'vila-a', factionId: 'f' });
const charm = (memory, times) => {
  for (let i = 0; i < times; i += 1) memory.ledger.record(PLAYER, home, SocialDeed.CHARMED);
};

test('um visitante sem histórico é desconhecido, seja qual for a espécie', () => {
  assert.equal(localTrust(new SocialMemory(), PLAYER, 'vila-a'), Trust.UNKNOWN);
});

test('quem ganha confiança numa vila fica de confiança só nela; a reputação na outra não muda', () => {
  const memory = new SocialMemory();
  charm(memory, Math.ceil(TRUSTED_STANDING / 2));
  assert.equal(localTrust(memory, PLAYER, 'vila-a'), Trust.TRUSTED);
  assert.equal(localTrust(memory, PLAYER, 'vila-b'), Trust.UNKNOWN);
  assert.equal(memory.ledger.score(PLAYER, ReputationScope.SETTLEMENT, 'vila-b'), 0);
});

test('um furto testemunhado continua pesando, mesmo para quem já era de confiança', () => {
  const memory = new SocialMemory();
  charm(memory, 20);
  commitTheft(memory, PLAYER, { settlementId: 'vila-a', factionId: 'f' }, { x: 1, y: 2, z: 3 });
  assert.equal(localTrust(memory, PLAYER, 'vila-a'), Trust.DISTRUSTED);
});
