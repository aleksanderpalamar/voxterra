import { CharacterBadgeView } from '../hud/characterBadgeView.js';
import { CharacterHud } from '../hud/characterHud.js';
import { CharacterSheetView } from '../hud/characterSheetView.js';
import { VitalsView } from '../hud/vitalsView.js';
import { createRoll } from '../survival/dice.js';
import { isNearCampfire } from '../survival/restSites.js';
import { CharacterCreator } from '../ui/characterCreator.js';
import { CharacterCreatorView } from '../ui/characterCreatorView.js';
import { CharacterGate } from './characterGate.js';
import { CharacterSession } from './characterSession.js';

function createCharacterHud(document, requireElement) {
  return new CharacterHud({
    badge: new CharacterBadgeView({
      root: requireElement('character-badge'),
      name: requireElement('character-badge-name'),
      detail: requireElement('character-badge-detail'),
      ability: requireElement('character-badge-ability'),
      stash: requireElement('character-badge-stash'),
    }),
    sheet: new CharacterSheetView({ document, root: requireElement('character-sheet') }),
    vitals: new VitalsView({
      document,
      health: requireElement('vitals-health'),
      temporary: requireElement('vitals-temporary'),
      label: requireElement('vitals-label'),
      notes: requireElement('vitals-notes'),
      overlay: requireElement('condition-overlay'),
      overlayTitle: requireElement('condition-title'),
      overlayDetail: requireElement('condition-detail'),
    }),
  });
}

function createCharacterCreator(document, requireElement, random) {
  const view = new CharacterCreatorView({
    document,
    root: requireElement('character-creator'),
    title: requireElement('creator-title'),
    progress: requireElement('creator-progress'),
    content: requireElement('creator-content'),
    problem: requireElement('creator-problem'),
    backButton: requireElement('creator-back'),
    nextButton: requireElement('creator-next'),
    cancelButton: requireElement('creator-cancel'),
  });
  return new CharacterCreator({ view, random });
}

export function createCharacterComponents({ document, requireElement, random, saved, menu, autosave, world, player, inventory, respawn, isSheltered = () => false }) {
  const character = saved?.character ?? null;
  const characterSession = new CharacterSession({
    hud: createCharacterHud(document, requireElement),
    player,
    inventory,
    roll: createRoll(random),
    respawn,
    isAtCamp: () => isNearCampfire((x, y, z) => world.getBlock(x, y, z), player.position) || isSheltered(player.position),
    savedSurvival: saved?.survival ?? null,
    savedInventory: saved?.inventory ?? null,
  });
  autosave.setSurvivalSource(() => characterSession.survivalSnapshot());
  autosave.setInventorySource(() => (characterSession.character === null ? saved?.inventory ?? null : inventory.snapshot()));
  const creator = createCharacterCreator(document, requireElement, random);
  return {
    characterGate: new CharacterGate({ character, creator, menu, autosave }),
    characterSession,
  };
}
