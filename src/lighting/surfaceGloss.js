import { BlockType } from '../world/blockTypes.js';

export const GLOSS_SHIFT = 4;

export const Gloss = Object.freeze({
  MATTE: 0,
  SNOW: 1,
  ICE: 2,
});

const GLOSSY_BLOCKS = new Map([
  [BlockType.ICE, Gloss.ICE],
  [BlockType.SNOW, Gloss.SNOW],
]);

export function glossOf(type) {
  return GLOSSY_BLOCKS.get(type) ?? Gloss.MATTE;
}
