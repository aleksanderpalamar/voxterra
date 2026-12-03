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

const WOOL_PIXELS = Object.freeze([
  '................',
  '................',
  '.....######.....',
  '...##wwWwwW##...',
  '..#wWwwwWwwww#..',
  '.#wwwWwwwwWwwW#.',
  '.#WwwwwWwwwwww#.',
  '.#wwWwwwwWwwWw#.',
  '.#wwwwWwwwwwww#.',
  '.#WwwwwwwWwwww#.',
  '..#wwWwwwwwWw#..',
  '...##wwwWww##...',
  '.....######.....',
  '................',
  '................',
  '................',
]);

const MILK_PIXELS = Object.freeze([
  '................',
  '......####......',
  '......#cc#......',
  '.....##cc##.....',
  '....#wwwwww#....',
  '...#wwwwwwww#...',
  '...#mmmmmmmm#...',
  '...#mmmmmmmm#...',
  '...#mMmmmmmm#...',
  '...#mMmmmmmm#...',
  '...#mmmmmmmm#...',
  '...#mmmmmmmm#...',
  '...#mmmmmmmm#...',
  '....########....',
  '................',
  '................',
]);

const EGG_PIXELS = Object.freeze([
  '................',
  '................',
  '................',
  '.......##.......',
  '......#ee#......',
  '.....#eEee#.....',
  '....#eEeeee#....',
  '....#eeeeee#....',
  '...#eeeeeeee#...',
  '...#eeeeeeee#...',
  '...#eeeeeeoe#...',
  '....#eeeeoe#....',
  '.....#eeee#.....',
  '......####......',
  '................',
  '................',
]);

export const PRODUCE_ART = Object.freeze({
  [Item.WHEAT]: Object.freeze({ pixels: WHEAT_PIXELS, colors: { g: '#b08a2e', G: '#e8c25a', s: '#a8964a', r: '#8a5a2b', '#': '#3b2714' } }),
  [Item.WOOL]: Object.freeze({ pixels: WOOL_PIXELS, colors: { '#': '#8a8478', w: '#ece8dc', W: '#c9c3b4' } }),
  [Item.MILK]: Object.freeze({ pixels: MILK_PIXELS, colors: { '#': '#4a3a28', c: '#8a5a2b', w: '#b9b2a4', m: '#f6f4ee', M: '#ffffff' } }),
  [Item.EGG]: Object.freeze({ pixels: EGG_PIXELS, colors: { '#': '#8a6a48', e: '#efe2c8', E: '#fff8ea', o: '#d6c2a0' } }),
});
