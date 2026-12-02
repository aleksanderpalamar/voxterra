import { MouseButton } from '../input/mouseInput.js';
import { ActionResult } from './combatSession.js';

export class PointerActions {
  constructor({ inventory, combat, player, targeting }) {
    this.inventory = inventory;
    this.combat = combat;
    this.player = player;
    this.targeting = targeting;
  }

  press(button) {
    if (button === MouseButton.SECONDARY && this.useHeld() === ActionResult.HANDLED) return;
    const target = this.targeting.current;
    if (target === null) return;
    if (button === MouseButton.PRIMARY) this.hit(target);
    if (button === MouseButton.SECONDARY) this.inventory.placeAt(target, this.player.bounds());
  }

  useHeld() {
    return this.combat.useHeld(this.player);
  }

  hit(target) {
    if (this.combat.strike(target, this.player.bounds()) === ActionResult.HANDLED) return;
    this.inventory.breakAt(target.position);
    this.combat.release(target.position);
  }
}
