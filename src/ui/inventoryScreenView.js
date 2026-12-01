import { element } from './elements.js';
import { SlotDrag } from './slotDrag.js';

export class InventoryScreenView {
  constructor({ document, root, panel, bag, load, slots, shortcuts, createIcon }) {
    this.document = document;
    this.root = root;
    this.bag = bag;
    this.load = load;
    this.slots = slots;
    this.shortcuts = shortcuts;
    this.createIcon = createIcon;
    this.icons = new Map();
    this.handlers = null;
    this.drag = new SlotDrag({ document, panel, onDrop: (index, amount) => this.handlers.dropSlot(index, amount) });
  }

  bind(handlers) {
    this.handlers = handlers;
  }

  show() {
    this.root.hidden = false;
  }

  hide() {
    if (this.root.contains(this.document.activeElement)) this.document.activeElement.blur();
    this.root.hidden = true;
  }

  iconFor(item) {
    if (!this.icons.has(item)) this.icons.set(item, this.createIcon(item));
    return this.icons.get(item);
  }

  render({ slots, bag, load, shortcuts, canAssign }) {
    this.bag.textContent = bag;
    this.load.textContent = load;
    this.slots.replaceChildren(...slots.map((slot) => this.slotElement(slot)));
    this.shortcuts.replaceChildren(...shortcuts.map((shortcut, index) => element(this.document, 'button', {
      className: 'secondary-button inventory-shortcut',
      text: `${shortcut.key} · ${shortcut.name}`,
      attributes: canAssign ? { type: 'button' } : { type: 'button', disabled: '' },
      on: { click: () => this.handlers.assignShortcut(index) },
    })));
  }

  slotElement({ index, item, name, count, weight, shortcut, selected }) {
    const children = [
      element(this.document, 'span', { className: 'inventory-name', text: item === null ? name : `${name} ×${count}` }),
      element(this.document, 'span', { className: 'inventory-weight', text: weight }),
    ];
    if (item !== null) children.unshift(this.iconFor(item));
    if (shortcut !== null) children.push(element(this.document, 'span', { className: 'inventory-badge', text: shortcut }));
    return element(this.document, 'button', {
      className: 'inventory-slot',
      attributes: { type: 'button', 'aria-pressed': String(selected), ...(item === null ? { disabled: '' } : {}) },
      on: {
        click: () => {
          if (!this.drag.consumeClick()) this.handlers.selectSlot(index);
        },
        pointerdown: (event) => {
          if (item !== null) this.drag.begin(event, index, this.iconFor(item));
        },
      },
    }, children);
  }
}
