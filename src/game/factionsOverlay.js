import { KeyBinding } from '../input/keyBindings.js';
import { describeFactions } from '../ui/factionsModel.js';
import { ScreenExit } from './screenOverlay.js';

export class FactionsOverlay {
  constructor({ town, view }) {
    this.town = town;
    this.view = view;
  }

  open() {
    this.town.refreshDiplomacy();
    this.view.show();
    this.view.render(describeFactions({
      atlas: this.town.atlas,
      diplomacy: this.town.memory.diplomacy,
      ledger: this.town.memory.ledger,
      subject: this.town.subject,
      position: this.town.playerPosition(),
    }));
  }

  close() {
    this.view.hide();
  }

  key(code) {
    if (code === KeyBinding.FACTIONS) return ScreenExit.TO_GAME;
    if (code === KeyBinding.ESCAPE) return ScreenExit.TO_MENU;
    return ScreenExit.STAY;
  }
}
