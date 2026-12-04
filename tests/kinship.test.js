import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Species } from '../src/character/species.js';
import { Culture } from '../src/society/cultures.js';
import { KINSHIP_SPACE, KINSHIP_STANDING, Kinship, kinshipOf } from '../src/society/kinship.js';
import { Favor, buyPrice, sellPrice } from '../src/trade/haggling.js';
import { Item } from '../src/inventory/items.js';
import { Attitude } from '../src/social/attitude.js';
import { SocialEncounters } from '../src/social/socialEncounter.js';

const dwarfOfDeepHold = Object.freeze({ species: Species.DWARF, culture: Culture.DEEP_HOLD });

test('um anão de Deep Hold reconhece outro anão como do mesmo povo', () => {
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.DWARF), Kinship.KIN);
});

test('gnomos e humanos vivem em Deep Hold, então são conhecidos; um elfo é forasteiro', () => {
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.GNOME), Kinship.FAMILIAR);
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.HUMAN), Kinship.FAMILIAR);
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.ELF), Kinship.STRANGER);
});

test('quem é do mesmo povo paga menos e recebe mais; forasteiro paga mais', () => {
  const terms = (kinship) => ({ attitude: Attitude.INDIFFERENT, favor: Favor.NONE, kinship });
  const price = (kinship) => buyPrice(Item.LONGSWORD, 1, terms(kinship));
  const offer = (kinship) => sellPrice(Item.LONGSWORD, 1, terms(kinship));
  assert.ok(price(Kinship.KIN) < price(Kinship.FAMILIAR) && price(Kinship.FAMILIAR) < price(Kinship.STRANGER));
  assert.ok(offer(Kinship.KIN) > offer(Kinship.FAMILIAR) && offer(Kinship.FAMILIAR) > offer(Kinship.STRANGER));
  assert.equal(price(Kinship.FAMILIAR), buyPrice(Item.LONGSWORD, 1, { attitude: Attitude.INDIFFERENT, favor: Favor.NONE }));
});

test('a afinidade empurra a atitude inicial, sem passar por cima da reputação', () => {
  const ledger = (standing) => ({ standing: () => standing });
  const target = { id: 'n', species: Species.DWARF, affiliation: {} };
  const encounter = (standing, kinship) => new SocialEncounters({ roll: null, ledger: ledger(standing), lockouts: null, bias: () => KINSHIP_STANDING[kinship] });
  assert.equal(encounter(0, Kinship.KIN).attitude('player', target), Attitude.INDIFFERENT);
  assert.equal(encounter(20, Kinship.KIN).attitude('player', target), Attitude.FRIENDLY);
  assert.equal(encounter(20, Kinship.FAMILIAR).attitude('player', target), Attitude.INDIFFERENT);
  assert.equal(encounter(-20, Kinship.STRANGER).attitude('player', target), Attitude.HOSTILE);
  assert.equal(new SocialEncounters({ roll: null, ledger: ledger(20), lockouts: null }).attitude('player', target), Attitude.INDIFFERENT);
});

test('o espaço pessoal cresce do mesmo povo ao forasteiro', () => {
  assert.ok(KINSHIP_SPACE[Kinship.KIN] < KINSHIP_SPACE[Kinship.FAMILIAR]);
  assert.ok(KINSHIP_SPACE[Kinship.FAMILIAR] < KINSHIP_SPACE[Kinship.STRANGER]);
});
