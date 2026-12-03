import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Thefts, commitTheft } from '../src/social/thefts.js';
import { SocialMemory } from '../src/social/socialMemory.js';
import { DEED_EFFECTS, ReputationScope, SocialDeed } from '../src/social/reputation.js';

const chest = { x: 3, y: 40, z: -7 };

test('cada baú furtado conta uma vez só e marca o personagem como Ladrão naquele povoado', () => {
  const thefts = new Thefts();
  assert.equal(thefts.isThiefIn('s:1'), false);
  assert.equal(thefts.record('s:1', chest), true);
  assert.equal(thefts.record('s:1', chest), false, 'mesmo baú, mesma ação');
  assert.equal(thefts.isThiefIn('s:1'), true);
  assert.equal(thefts.isThiefIn('s:2'), false);
  assert.equal(thefts.wasRobbed(chest), true);
});

test('furtos e a marca de Ladrão sobrevivem ao salvar e carregar', () => {
  const memory = new SocialMemory();
  memory.thefts.record('s:1', chest);
  const loaded = SocialMemory.fromJSON(JSON.parse(JSON.stringify(memory.toJSON())));
  assert.equal(loaded.thefts.isThiefIn('s:1'), true);
  assert.equal(loaded.thefts.wasRobbed(chest), true);
});

test('saves antigos, sem furtos, carregam limpos', () => {
  const loaded = SocialMemory.fromJSON({ reputation: [] });
  assert.equal(loaded.thefts.isThiefIn('s:1'), false);
  assert.equal(Thefts.fromJSON({ chests: [1, 'x'], marked: [null] }).isThiefIn('null'), false);
});

test('o furto pesa sobre o povoado e um pouco sobre a facção, mais que uma ameaça', () => {
  const theft = DEED_EFFECTS[SocialDeed.THEFT];
  assert.ok(theft[ReputationScope.SETTLEMENT] < DEED_EFFECTS[SocialDeed.THREAT_FAILED][ReputationScope.SETTLEMENT]);
  assert.ok(theft[ReputationScope.FACTION] < 0);
});

test('o furto deliberado tira reputação do povoado e da facção uma vez por baú', () => {
  const memory = new SocialMemory();
  const owner = { settlementId: 's:1', factionId: 'f:1' };
  assert.equal(commitTheft(memory, 'player', owner, chest), true);
  const settlement = memory.ledger.score('player', ReputationScope.SETTLEMENT, 's:1');
  assert.equal(settlement, DEED_EFFECTS[SocialDeed.THEFT][ReputationScope.SETTLEMENT]);
  assert.equal(commitTheft(memory, 'player', owner, chest), false);
  assert.equal(memory.ledger.score('player', ReputationScope.SETTLEMENT, 's:1'), settlement, 'sem castigo repetido');
  assert.ok(memory.ledger.score('player', ReputationScope.FACTION, 'f:1') < 0);
});
