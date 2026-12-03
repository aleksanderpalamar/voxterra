import { Item } from '../inventory/items.js';

const WHEAT_PIXELS = Object.freeze([
  '......g..g......',
  '.....gGggGg.....',
  '....g.gGGg.g....',
  '.....gGggGg.....',
  '....g.gGGg.g....',
  '.....gGggGg.....',
  '......gssg......',
  '.......ss.......',
  '.....#rrrr#.....',
  '.......ss.......',
  '......s..s......',
  '.....s....s.....',
  '....s......s....',
  '................',
  '................',
  '................',
]);

export const PRODUCE_ART = Object.freeze({
  [Item.WHEAT]: Object.freeze({ pixels: WHEAT_PIXELS, colors: { g: '#b08a2e', G: '#e8c25a', s: '#a8964a', r: '#8a5a2b', '#': '#3b2714' } }),
});
