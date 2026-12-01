import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InventoryScreen } from '../src/ui/inventoryScreen.js';
import { Hotbar } from '../src/hotbar/hotbar.js';
import { Inventory } from '../src/inventory/inventory.js';
import { Item } from '../src/inventory/items.js';

class FakeView {
  bind(handlers) { this.handlers = handlers; }
  show() { this.visible = true; }
  hide() { this.visible = false; }
  render(model) { this.model = model; }
}

function setup() {
  const inventory = new Inventory({ hasBag: true });
  inventory.add(Item.CAMPFIRE, 1);
  inventory.add(Item.STONE, 3);
  const session = { inventory, hotbar: new Hotbar([Item.CAMPFIRE]), strength: 12 };
  const view = new FakeView();
  const screen = new InventoryScreen({ view, session });
  return { view, screen, session };
}

test('open mostra o inventário sem espaço selecionado e close esconde', () => {
  const { view, screen } = setup();
  screen.open();
  assert.equal(view.visible, true);
  assert.equal(screen.isOpen, true);
  assert.equal(view.model.canAssign, false);
  screen.close();
  assert.equal(view.visible, false);
  assert.equal(screen.isOpen, false);
});

test('selecionar um espaço e escolher o atalho atribui o item', () => {
  const { view, screen, session } = setup();
  screen.open();
  view.handlers.selectSlot(1);
  assert.equal(view.model.slots[1].selected, true);
  view.handlers.assignShortcut(2);
  assert.deepEqual(session.hotbar.snapshot(), [Item.CAMPFIRE, null, Item.STONE, null, null]);
  assert.equal(view.model.slots[1].shortcut, '3');
});

test('sem espaço selecionado, ou com espaço vazio, atribuir não faz nada', () => {
  const { view, screen, session } = setup();
  screen.open();
  view.handlers.assignShortcut(2);
  view.handlers.selectSlot(7);
  view.handlers.assignShortcut(2);
  assert.deepEqual(session.hotbar.snapshot(), [Item.CAMPFIRE, null, null, null, null]);
});

test('clicar de novo no espaço selecionado desfaz a seleção', () => {
  const { view, screen } = setup();
  screen.open();
  view.handlers.selectSlot(1);
  view.handlers.selectSlot(1);
  assert.equal(view.model.slots[1].selected, false);
});
