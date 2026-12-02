import { Item } from '../inventory/items.js';

const COIN_PIXELS = Object.freeze([
  '................',
  '................',
  '................',
  '.....######.....',
  '....#oooooo#....',
  '...#oohhhhoo#...',
  '...#ohooooho#...',
  '...#ohoSSoho#...',
  '...#ohoSSoho#...',
  '...#ohooooho#...',
  '...#oohhhhoo#...',
  '....#oooooo#....',
  '.....######.....',
  '................',
  '................',
  '................',
]);

function coin(rim, face, shine, stamp) {
  return Object.freeze({ pixels: COIN_PIXELS, colors: Object.freeze({ '#': rim, o: face, h: shine, S: stamp }) });
}

export const COIN_ART = Object.freeze({
  [Item.COPPER_PIECE]: coin('#5a2e14', '#b8693a', '#e09a62', '#7a3f1e'),
  [Item.SILVER_PIECE]: coin('#4f565e', '#b9c0c8', '#eef2f5', '#7d858e'),
  [Item.GOLD_PIECE]: coin('#6b4a0e', '#d8a83a', '#f6dc7a', '#9c7418'),
});
