import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Kinship } from '../src/society/kinship.js';
import { Trust } from '../src/social/localTrust.js';
import { greetingFor } from '../src/ui/greetingTexts.js';
import { describeConversation } from '../src/ui/conversationModel.js';
import { Attitude } from '../src/social/attitude.js';
import { Favor } from '../src/trade/haggling.js';
import { Culture } from '../src/society/cultures.js';
import { Species } from '../src/character/species.js';

const npc = Object.freeze({ id: 's:0:0:0:3', name: { given: 'Bruna', family: 'Pedraforte' }, species: Species.DWARF, profession: 'guard' });

test('a saudação depende da confiança na vila; a espécie só dá o tom', () => {
  const unknownKin = greetingFor(npc, 'Kathhelm', { kinship: Kinship.KIN, trust: Trust.UNKNOWN });
  const trustedKin = greetingFor(npc, 'Kathhelm', { kinship: Kinship.KIN, trust: Trust.TRUSTED });
  const trustedOther = greetingFor(npc, 'Kathhelm', { kinship: Kinship.UNCOMMON, trust: Trust.TRUSTED });
  const distrusted = greetingFor(npc, 'Kathhelm', { kinship: Kinship.KIN, trust: Trust.DISTRUSTED });
  assert.match(unknownKin, /não conheço você/);
  assert.match(trustedKin, /de novo/);
  assert.match(trustedOther, /de novo/);
  assert.doesNotMatch(distrusted, /de novo|Boas-vindas/);
});

test('a conversa mostra a confiança da vila; espécie diferente não é marcada como forasteira', () => {
  const view = (kinship, trust, thief = false) => describeConversation({
    npc, settlement: { name: 'Kathhelm', culture: Culture.DEEP_HOLD },
    terms: { attitude: Attitude.INDIFFERENT, favor: Favor.NONE, kinship, trust }, purse: 0, carried: [], log: [], thief,
  }).attitude;
  assert.equal(view(Kinship.KIN, Trust.UNKNOWN), 'Indiferente · Mesmo povo · Desconhecido');
  assert.equal(view(Kinship.UNCOMMON, Trust.UNKNOWN), 'Indiferente · Desconhecido');
  assert.equal(view(Kinship.UNCOMMON, Trust.TRUSTED), 'Indiferente · De confiança');
  assert.equal(view(Kinship.FAMILIAR, Trust.DISTRUSTED, true), 'Indiferente · Ladrão');
  assert.equal(view(Kinship.FAMILIAR, Trust.DISTRUSTED), 'Indiferente · Malvisto');
});
