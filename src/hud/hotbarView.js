import { element } from '../ui/elements.js';

const SELECTED_CLASS = 'selected';

export class HotbarView {
  constructor({ document, slots, load, createIcon }) {
    this.document = document;
    this.container = slots;
    this.load = load;
    this.createIcon = createIcon;
    this.icons = new Map();
  }

  iconFor(item) {
    if (!this.icons.has(item)) {
      const icon = this.createIcon(item);
      icon.classList.add('hotbar-icon');
      this.icons.set(item, icon);
    }
    return this.icons.get(item);
  }

  render({ slots, load }) {
    this.container.replaceChildren(...slots.map((slot) => this.slotElement(slot)));
    this.load.textContent = load.text;
    this.load.classList.toggle('heavy', load.heavy);
  }

  slotElement({ key, item, name, count, selected }) {
    const children = [element(this.document, 'span', { className: 'hotbar-key', text: key })];
    if (item !== null) {
      const icon = this.iconFor(item);
      icon.classList.toggle('hotbar-icon-missing', count === 0);
      children.unshift(icon);
      children.push(element(this.document, 'span', { className: 'hotbar-count', text: String(count) }));
    }
    const slot = element(this.document, 'div', { className: 'hotbar-slot', attributes: { title: name } }, children);
    slot.classList.toggle(SELECTED_CLASS, selected);
    return slot;
  }
}
