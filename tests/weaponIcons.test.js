import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WEAPON_ART } from '../src/hud/weaponIcons.js';
import { ITEMS, Item } from '../src/inventory/items.js';

test('toda arma tem pixel art 16×16 só com cores definidas', () => {
  const weapons = Object.values(ITEMS).filter(({ block, id }) => block === null && id !== Item.BAG).map(({ id }) => id);
  assert.deepEqual(Object.keys(WEAPON_ART).sort(), weapons.sort());
  for (const [item, { pixels, colors }] of Object.entries(WEAPON_ART)) {
    assert.equal(pixels.length, 16, item);
    assert.ok(pixels.every((row) => row.length === 16), item);
    assert.ok(pixels.every((row) => [...row].every((pixel) => pixel === '.' || colors[pixel] !== undefined)), item);
  }
});
