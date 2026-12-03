import { BreathShape } from '../combat/breathWeapon.js';
import { KeyBinding, SHIFT_KEYS } from '../input/keyBindings.js';
import { RestKind } from '../survival/rest.js';

function useSpeciesAbility({ characterSession, combat, keyboard, viewer }) {
  if (!characterSession.canAct()) return;
  const shape = SHIFT_KEYS.some((code) => keyboard.isPressed(code)) ? BreathShape.LINE : BreathShape.CONE;
  if (combat.breathe(viewer, shape)) return;
  characterSession.triggerRush();
}

function talk({ characterSession, residents, town, animals, chests, sleep, targeting, openScreen }) {
  if (!characterSession.canAct()) return;
  const conversation = town.conversationWith(residents.lookedAtNow());
  if (conversation !== null) {
    openScreen(conversation);
    return;
  }
  if (animals.tendLookedAt()) return;
  const chest = chests.screenFor(targeting.current);
  if (chest !== null) {
    openScreen(chest);
    return;
  }
  sleep.tryBed(targeting.current);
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
    [KeyBinding.TALK]: () => talk(game),
    [KeyBinding.FACTIONS]: () => game.openScreen(game.town.factionsPanel()),
    [KeyBinding.PICK_UP]: () => {
      if (characterSession.canAct()) inventory.pickUpAimed();
    },
  });
}
