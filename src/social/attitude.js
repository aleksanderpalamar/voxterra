import { RollMode } from '../combat/rolls.js';

export const Attitude = Object.freeze({
  FRIENDLY: 'friendly',
  INDIFFERENT: 'indifferent',
  HOSTILE: 'hostile',
});

const INFLUENCE_MODES = Object.freeze({
  [Attitude.FRIENDLY]: RollMode.ADVANTAGE,
  [Attitude.INDIFFERENT]: RollMode.NORMAL,
  [Attitude.HOSTILE]: RollMode.DISADVANTAGE,
});

export function influenceMode(attitude) {
  return INFLUENCE_MODES[attitude];
}
