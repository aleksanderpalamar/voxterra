import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Kinship } from '../src/society/kinship.js';
import { greetingFor } from '../src/ui/greetingTexts.js';
import { describeConversation } from '../src/ui/conversationModel.js';
import { Attitude } from '../src/social/attitude.js';
import { Favor } from '../src/trade/haggling.js';
import { Culture } from '../src/society/cultures.js';
import { Species } from '../src/character/species.js';

const npc = Object.freeze({ id: 's:0:0:0:3', name: { given: 'Bruna', family: 'Pedraforte' }, species: Species.DWARF, profession: 'guard' });

test('a saudação muda conforme a afinidade e é sempre a mesma para o mesmo morador', () => {
  const greetings = Object.values(Kinship).map((kinship) => greetingFor(npc, 'Kathhelm', kinship));
  assert.equal(new Set(greetings).size, 3);
  assert.equal(greetingFor(npc, 'Kathhelm', Kinship.KIN), greetingFor(npc, 'Kathhelm', Kinship.KIN));
});

test('a conversa mostra se o morador vê você como do mesmo povo ou como forasteiro', () => {
  const view = (kinship) => describeConversation({
    npc, settlement: { name: 'Kathhelm', culture: Culture.DEEP_HOLD },
    terms: { attitude: Attitude.INDIFFERENT, favor: Favor.NONE, kinship }, purse: 0, carried: [], log: [],
  }).attitude;
  assert.equal(view(Kinship.KIN), 'Indiferente · Mesmo povo');
  assert.equal(view(Kinship.FAMILIAR), 'Indiferente');
  assert.equal(view(Kinship.STRANGER), 'Indiferente · Forasteiro');
});
