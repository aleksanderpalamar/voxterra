import { KeyBinding } from '../input/keyBindings.js';
import { describeChest } from '../ui/chestModel.js';
import { ScreenExit } from './screenOverlay.js';

export class ChestOverlay {
  constructor({ storage, inventory, position, view }) {
    this.storage = storage;
    this.inventory = inventory;
    this.position = position;
    this.view = view;
  }

  open() {
    this.view.show({
      store: (index) => this.move(() => this.storage.store(this.inventory.inventory, index, this.position)),
      retrieve: (index) => this.move(() => this.storage.retrieve(this.inventory.inventory, index, this.position, this.inventory.strength)),
    });
    this.render();
  }

  move(transfer) {
    this.inventory.transact(transfer);
    this.render();
  }

  render() {
    this.view.render(describeChest({ chest: this.storage.contentsAt(this.position), player: this.inventory.inventory }));
  }

  close() {
    this.view.hide();
  }

  key(code) {
    if (code === KeyBinding.ESCAPE) return ScreenExit.TO_MENU;
    if (code === KeyBinding.TALK) return ScreenExit.TO_GAME;
    return ScreenExit.STAY;
  }
}
