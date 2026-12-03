import { Item } from '../inventory/items.js';

const SHEEP_PIXELS = Object.freeze([
  '................',
  '................',
  '................',
  '....#########...',
  '...#wwwWwwwww#..',
  '.###wWwwwwWwww#.',
  '#fff#wwwwwwWww#.',
  '#fef#wwWwwwwww#.',
  '#fff#wwwwwWwww#.',
  '.###wwwwwwwwww#.',
  '....#########...',
  '....#f#...#f#...',
  '....#f#...#f#...',
  '....###...###...',
  '................',
  '................',
]);

const COW_PIXELS = Object.freeze([
  '................',
  '................',
  'h..h............',
  '####............',
  '#bb#############',
  '#be#bbbWWbbbbbb#',
  '#bb#bbWWWbbbWbb#',
  '#pp#bbbWbbbbWWb#',
  '.##.#bbbbbbbbbb#',
  '....#bbbbbbbbbb#',
  '....############',
  '....#b#....#b#..',
  '....#b#....#b#..',
  '....###....###..',
  '................',
  '................',
]);

const CHICKEN_PIXELS = Object.freeze([
  '................',
  '................',
  '......rr........',
  '.....####.......',
  '.....#ww#.......',
  '....y#ew#.......',
  '.....#ww######..',
  '.....#wwwwwwww#.',
  '.....#wwWWwwww#.',
  '.....#wwwWWwww#.',
  '......#wwwwww#..',
  '.......######...',
  '........y..y....',
  '........y..y....',
  '.......yy.yy....',
  '................',
]);

export const ANIMAL_ART = Object.freeze({
  [Item.SHEEP]: Object.freeze({ pixels: SHEEP_PIXELS, colors: { '#': '#5a5248', w: '#ece8dc', W: '#c9c3b4', f: '#3a332c', e: '#101010' } }),
  [Item.COW]: Object.freeze({ pixels: COW_PIXELS, colors: { '#': '#2a1e14', b: '#6b4426', W: '#f2efe6', e: '#101010', p: '#e8a8a0', h: '#d8d0c0' } }),
  [Item.CHICKEN]: Object.freeze({ pixels: CHICKEN_PIXELS, colors: { '#': '#6a6258', w: '#faf8f2', W: '#dcd6ca', e: '#101010', r: '#c8322a', y: '#e8a830' } }),
});
