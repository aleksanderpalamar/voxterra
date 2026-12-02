import { PLAYER_DIMENSIONS } from './player.js';

export function eyeHeightFor(heightScale, base = PLAYER_DIMENSIONS.eyeHeight) {
  return base * heightScale;
}
