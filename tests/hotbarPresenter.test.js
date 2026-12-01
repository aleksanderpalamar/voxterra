import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bindHotbarDisplay } from '../src/hud/hotbarPresenter.js';
import { Hotbar } from '../src/hotbar/hotbar.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

function fakeSession() {
  const listeners = [];
  return {
    hotbar: new Hotbar([Item.STONE]),
    inventory: new Inventory(),
    strength: 10,
    onChange: (listener) => listeners.push(listener),
    emit: () => listeners.forEach((listener) => listener()),
  };
}

test('mostra a hotbar ao ligar e de novo a cada mudança do inventário', () => {
  const session = fakeSession();
  const rendered = [];
  const names = [];
  bindHotbarDisplay({
    inventory: session,
    hotbarView: { render: (view) => rendered.push(view.slots[0].count) },
    hud: { setSelectedBlock: (name) => names.push(name) },
  });
  session.inventory.add(Item.STONE, 3);
  session.emit();
  assert.deepEqual(rendered, [0, 3]);
  assert.deepEqual(names, ['Stone (0)', 'Stone (3)']);
});
