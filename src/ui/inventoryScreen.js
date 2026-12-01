import { describeInventory } from '../hud/inventoryDisplay.js';

export class InventoryScreen {
  constructor({ view, session, player }) {
    this.view = view;
    this.session = session;
    this.player = player;
    this.isOpen = false;
    this.selectedSlot = null;
    view.bind({
      selectSlot: (index) => this.selectSlot(index),
      assignShortcut: (index) => this.assignShortcut(index),
      dropSlot: (index, amount) => this.dropSlot(index, amount),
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

  dropSlot(index, amount) {
    this.session.dropFromSlot(index, amount, this.player);
    if ((this.session.inventory.slots[index] ?? null) === null && this.selectedSlot === index) this.selectedSlot = null;
    this.render();
  }

  render() {
    if (!this.isOpen) return;
    const { inventory, hotbar, strength } = this.session;
    this.view.render(describeInventory({ inventory, hotbar, strength, selectedSlot: this.selectedSlot }));
  }
}
