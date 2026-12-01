import { randomInt } from '../core/random.js';

export function createRoll(random) {
  return (sides) => randomInt(random, 1, sides);
}
