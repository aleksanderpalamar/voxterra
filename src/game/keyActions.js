import { BreathShape } from '../combat/breathWeapon.js';
import { KeyBinding, SHIFT_KEYS } from '../input/keyBindings.js';
import { RestKind } from '../survival/rest.js';

function useSpeciesAbility({ characterSession, combat, keyboard, viewer }) {
  if (!characterSession.canAct()) return;
  const shape = SHIFT_KEYS.some((code) => keyboard.isPressed(code)) ? BreathShape.LINE : BreathShape.CONE;
  if (combat.breathe(viewer, shape)) return;
  characterSession.triggerRush();
}

export function createKeyActions(game) {
  const { statsPanel, debugOverlay, characterSession, inventory, cameraRig, combat, openInventory } = game;
  return Object.freeze({
    [KeyBinding.STATS_PANEL]: () => statsPanel.toggle(),
    [KeyBinding.DEBUG]: () => debugOverlay.toggle(),
    [KeyBinding.CHARACTER_SHEET]: () => characterSession.toggleSheet(),
    [KeyBinding.SPECIES_ABILITY]: () => useSpeciesAbility(game),
    [KeyBinding.SHORT_REST]: () => characterSession.startRest(RestKind.SHORT),
    [KeyBinding.LONG_REST]: () => characterSession.startRest(RestKind.LONG),
    [KeyBinding.INVENTORY]: () => openInventory(),
    [KeyBinding.CAMERA]: () => cameraRig.cycle(),
    [KeyBinding.NEXT_SPELL]: () => combat.nextSpell(),
    [KeyBinding.PICK_UP]: () => {
      if (characterSession.canAct()) inventory.pickUpAimed();
    },
  });
}
