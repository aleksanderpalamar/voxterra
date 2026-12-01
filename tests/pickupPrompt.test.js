import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describePickup } from '../src/hud/pickupPrompt.js';
import { AimKind } from '../src/inventory/aim.js';
import { Item } from '../src/inventory/items.js';

test('sem alvo não há dica', () => {
  assert.equal(describePickup(null), null);
});

test('item solto mostra nome, quantidade e a tecla F', () => {
  assert.equal(describePickup({ kind: AimKind.ITEM, entry: { item: Item.GRASS, count: 3 } }), 'Pegar Grass ×3 [F]');
  assert.equal(describePickup({ kind: AimKind.ITEM, entry: { item: Item.CAMPFIRE, count: 1 } }), 'Pegar Campfire [F]');
});

test('saco da morte mostra recuperar pertences', () => {
  assert.equal(describePickup({ kind: AimKind.STASH, entry: {} }), 'Recuperar pertences [F]');
});
