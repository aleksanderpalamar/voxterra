import { describeInventory } from '../hud/inventoryDisplay.js';

export class InventoryScreen {
  constructor({ view, session }) {
    this.view = view;
    this.session = session;
    this.isOpen = false;
    this.selectedSlot = null;
    view.bind({
      selectSlot: (index) => this.selectSlot(index),
      assignShortcut: (index) => this.assignShortcut(index),
    });
  }

  open() {
    this.isOpen = true;
    this.selectedSlot = null;
    this.view.show();
    this.render();
  }

  close() {
    this.isOpen = false;
    this.view.hide();
  }

  selectSlot(index) {
    this.selectedSlot = this.selectedSlot === index ? null : index;
    this.render();
  }

  assignShortcut(index) {
    const slot = this.selectedSlot === null ? null : this.session.inventory.slots[this.selectedSlot];
    if (!slot) return;
    this.session.hotbar.assign(index, slot.item);
    this.render();
  }

  render() {
    if (!this.isOpen) return;
    const { inventory, hotbar, strength } = this.session;
    this.view.render(describeInventory({ inventory, hotbar, strength, selectedSlot: this.selectedSlot }));
  }
}
