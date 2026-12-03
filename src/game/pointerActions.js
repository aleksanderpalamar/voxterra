import { MouseButton } from '../input/mouseInput.js';
import { ActionResult } from './combatSession.js';

export class PointerActions {
  constructor({ inventory, combat, player, targeting, viewer, animals, beds }) {
    this.inventory = inventory;
    this.animals = animals;
    this.beds = beds;
    this.combat = combat;
    this.player = player;
    this.targeting = targeting;
    this.viewer = viewer;
  }

  press(button) {
    const target = this.targeting.current;
    if (button === MouseButton.SECONDARY && this.combat.useHeld(this.viewer, target) === ActionResult.HANDLED) return;
    if (target === null) return;
    if (button === MouseButton.PRIMARY) this.breakBlock(target);
    if (button === MouseButton.SECONDARY && this.animals.releaseHeld(target)) return;
    if (button === MouseButton.SECONDARY && this.beds.placeHeld(target, this.player.bounds(), this.viewer.lookDirection())) return;
    if (button === MouseButton.SECONDARY) this.inventory.placeAt(target, this.player.bounds());
  }

  breakBlock(target) {
    this.inventory.breakAt(target.position);
    this.combat.release(target.position);
  }
}
