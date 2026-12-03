import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WEAPON_ART } from '../src/hud/weaponIcons.js';
import { ITEMS, Item } from '../src/inventory/items.js';
import { COIN_ART } from '../src/hud/coinIcons.js';
import { isCoin } from '../src/trade/coins.js';

import { PRODUCE_ART } from '../src/hud/produceIcons.js';
import { ANIMAL_ART } from '../src/hud/animalIcons.js';
import { TOOL_ART } from '../src/hud/toolIcons.js';
test('toda arma e toda moeda têm pixel art 16×16 só com cores definidas', () => {
  const weapons = Object.values(ITEMS).filter(({ block, id }) => block === null && id !== Item.BAG && !isCoin(id) && PRODUCE_ART[id] === undefined && ANIMAL_ART[id] === undefined && TOOL_ART[id] === undefined).map(({ id }) => id);
  assert.deepEqual(Object.keys(WEAPON_ART).sort(), weapons.sort());
  for (const [item, { pixels, colors }] of Object.entries({ ...WEAPON_ART, ...COIN_ART, ...PRODUCE_ART, ...ANIMAL_ART, ...TOOL_ART })) {
    assert.equal(pixels.length, 16, item);
    assert.ok(pixels.every((row) => row.length === 16), item);
    assert.ok(pixels.every((row) => [...row].every((pixel) => pixel === '.' || colors[pixel] !== undefined)), item);
  }
});
