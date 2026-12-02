import { KeyBinding } from '../input/keyBindings.js';
import { RestKind } from '../survival/rest.js';

export function createKeyActions({ statsPanel, debugOverlay, characterSession, inventory, cameraRig, combat, player, openInventory }) {
  return Object.freeze({
    [KeyBinding.STATS_PANEL]: () => statsPanel.toggle(),
    [KeyBinding.DEBUG]: () => debugOverlay.toggle(),
    [KeyBinding.CHARACTER_SHEET]: () => characterSession.toggleSheet(),
    [KeyBinding.ADRENALINE_RUSH]: () => characterSession.triggerRush(),
    [KeyBinding.SHORT_REST]: () => characterSession.startRest(RestKind.SHORT),
    [KeyBinding.LONG_REST]: () => characterSession.startRest(RestKind.LONG),
    [KeyBinding.INVENTORY]: () => openInventory(),
    [KeyBinding.CAMERA]: () => cameraRig.cycle(),
    [KeyBinding.NEXT_SPELL]: () => combat.nextSpell(),
    [KeyBinding.CAST_SPELL]: () => {
      if (characterSession.canAct()) combat.cast(player);
    },
    [KeyBinding.PICK_UP]: () => {
      if (characterSession.canAct()) inventory.pickUpAimed();
    },
  });
}
