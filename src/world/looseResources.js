import { BlockType } from './blockTypes.js';

const STICK_CHANCE = 1 / 80;
const STONE_CHANCE = 1 / 110;
const STICK_GROUNDS = new Set([BlockType.GRASS, BlockType.DIRT]);
const STONE_GROUNDS = new Set([BlockType.GRASS, BlockType.DIRT, BlockType.STONE, BlockType.SAND]);
const SALT = 0x10053;

function roll(seed, x, z) {
  let h = Math.imul(seed ^ SALT, 0x27d4eb2d) ^ Math.imul(x, 0x165667b1) ^ Math.imul(z, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function looseResourceAt(seed, x, z, ground) {
  const chance = roll(seed, x, z);
  if (chance < STICK_CHANCE) return STICK_GROUNDS.has(ground) ? BlockType.STICKS : null;
  if (chance < STICK_CHANCE + STONE_CHANCE) return STONE_GROUNDS.has(ground) ? BlockType.LOOSE_STONE : null;
  return null;
}

export function scatterLooseResources(chunk, seed, grounds, isCleared) {
  grounds.forEach(({ x, y, z }) => {
    if (y + 1 >= chunk.height || chunk.getBlock(x, y + 1, z) !== BlockType.AIR) return;
    const block = looseResourceAt(seed, x, z, chunk.getBlock(x, y, z));
    if (block === null || isCleared(x, z)) return;
    chunk.setBlock(x, y + 1, z, block);
  });
}
