import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Species } from '../src/character/species.js';
import { Culture } from '../src/society/cultures.js';
import { Kinship, kinshipOf } from '../src/society/kinship.js';
import { Favor, buyPrice, sellPrice } from '../src/trade/haggling.js';
import { Item } from '../src/inventory/items.js';
import { Attitude } from '../src/social/attitude.js';
import { SocialEncounters } from '../src/social/socialEncounter.js';

const dwarfOfDeepHold = Object.freeze({ species: Species.DWARF, culture: Culture.DEEP_HOLD });

test('um anão de Deep Hold reconhece outro anão como do mesmo povo', () => {
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.DWARF), Kinship.KIN);
});

test('gnomos e humanos são comuns em Deep Hold; elfos são incomuns ali', () => {
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.GNOME), Kinship.FAMILIAR);
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.HUMAN), Kinship.FAMILIAR);
  assert.equal(kinshipOf(dwarfOfDeepHold, Species.ELF), Kinship.UNCOMMON);
});

test('o ajuste de preço por espécie continua como estava', () => {
  const terms = (kinship) => ({ attitude: Attitude.INDIFFERENT, favor: Favor.NONE, kinship });
  const price = (kinship) => buyPrice(Item.LONGSWORD, 1, terms(kinship));
  const offer = (kinship) => sellPrice(Item.LONGSWORD, 1, terms(kinship));
  assert.ok(price(Kinship.KIN) < price(Kinship.FAMILIAR) && price(Kinship.FAMILIAR) < price(Kinship.UNCOMMON));
  assert.ok(offer(Kinship.KIN) > offer(Kinship.FAMILIAR) && offer(Kinship.FAMILIAR) > offer(Kinship.UNCOMMON));
});

test('a espécie não mexe na atitude: só a reputação conta', () => {
  const target = { id: 'n', species: Species.DWARF, affiliation: {} };
  const attitudeAt = (standing) => new SocialEncounters({ roll: null, ledger: { standing: () => standing }, lockouts: null }).attitude('player', target);
  assert.equal(attitudeAt(20), Attitude.INDIFFERENT);
  assert.equal(attitudeAt(25), Attitude.FRIENDLY);
});
