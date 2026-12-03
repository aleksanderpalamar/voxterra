import { element } from './elements.js';

export class ChestView {
  constructor({ document, root, panel, createIcon }) {
    this.document = document;
    this.root = root;
    this.panel = panel;
    this.createIcon = createIcon;
    this.handlers = null;
  }

  show(handlers) {
    this.handlers = handlers;
    this.root.hidden = false;
  }

  hide() {
    if (this.root.contains(this.document.activeElement)) this.document.activeElement.blur();
    this.root.hidden = true;
  }

  render({ chestSlots, playerSlots }) {
    this.panel.replaceChildren(
      element(this.document, 'h2', { className: 'creator-title', text: 'Baú' }),
      this.grid(chestSlots, (index) => this.handlers.retrieve(index)),
      element(this.document, 'h3', { className: 'chest-heading', text: 'Seu inventário' }),
      this.grid(playerSlots, (index) => this.handlers.store(index)),
      element(this.document, 'p', { className: 'inventory-help', text: 'Clique num item para movê-lo entre o baú e o inventário · E volta ao jogo · Esc menu' }),
    );
  }

  grid(slots, onPick) {
    return element(this.document, 'div', { className: 'inventory-slots' }, slots.map((slot) => this.slotElement(slot, onPick)));
  }

  slotElement({ index, item, name, count }, onPick) {
    const children = [element(this.document, 'span', { className: 'inventory-name', text: item === null ? name : `${name} ×${count}` })];
    if (item !== null) children.unshift(this.createIcon(item));
    return element(this.document, 'button', {
      className: 'inventory-slot',
      attributes: { type: 'button', ...(item === null ? { disabled: '' } : {}) },
      on: { click: () => onPick(index) },
    }, children);
  }
}
