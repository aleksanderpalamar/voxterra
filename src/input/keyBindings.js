export const KeyBinding = Object.freeze({
  FORWARD: 'KeyW',
  BACKWARD: 'KeyS',
  LEFT: 'KeyA',
  RIGHT: 'KeyD',
  JUMP: 'Space',
  STATS_PANEL: 'F2',
  DEBUG: 'F3',
  CHARACTER_SHEET: 'KeyC',
  SPECIES_ABILITY: 'KeyR',
  SHORT_REST: 'KeyZ',
  LONG_REST: 'KeyX',
  INVENTORY: 'KeyI',
  PICK_UP: 'KeyF',
  CAMERA: 'F5',
  NEXT_SPELL: 'KeyQ',
  TALK: 'KeyE',
  FACTIONS: 'KeyP',
  ESCAPE: 'Escape',
});

export const SHIFT_KEYS = Object.freeze(['ShiftLeft', 'ShiftRight']);

export const IN_WORLD_CAPTURED_KEYS = Object.freeze([KeyBinding.CAMERA]);

export const IDLE_INTENT = Object.freeze({ forward: 0, strafe: 0, jump: false });

const DIGIT_PREFIX = 'Digit';

function axisValue(isPressed, positive, negative) {
  return Number(isPressed(positive)) - Number(isPressed(negative));
}

export function readMovementIntent(isPressed) {
  return {
    forward: axisValue(isPressed, KeyBinding.FORWARD, KeyBinding.BACKWARD),
    strafe: axisValue(isPressed, KeyBinding.RIGHT, KeyBinding.LEFT),
    jump: isPressed(KeyBinding.JUMP),
  };
}

export function isMoving(intent) {
  return intent.forward !== 0 || intent.strafe !== 0 || intent.jump;
}

export function hotbarSlotFromKey(code, slotCount) {
  if (!code.startsWith(DIGIT_PREFIX)) return null;
  const slot = Number(code.slice(DIGIT_PREFIX.length)) - 1;
  if (!Number.isInteger(slot) || slot < 0 || slot >= slotCount) return null;
  return slot;
}
