import { ITEMS, Item } from '../inventory/items.js';
import { createBlockIconFactory } from './blockIcons.js';

const ICON_SIZE = 48;
const BAG_PIXELS = Object.freeze([
  '................',
  '......####......',
  '.....#....#.....',
  '.....#....#.....',
  '...##########...',
  '..#oooooooooo#..',
  '..#oooooooooo#..',
  '..#ooo####ooo#..',
  '..#ooo#bb#ooo#..',
  '..#ooo####ooo#..',
  '..#oooooooooo#..',
  '..#oooooooooo#..',
  '..#oooooooooo#..',
  '...##########...',
  '................',
  '................',
]);
const BAG_COLORS = Object.freeze({ '#': '#3b2714', o: '#8a5a2b', b: '#d9b04a' });

function paintBagIcon(document) {
  const canvas = document.createElement('canvas');
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;
  const context = canvas.getContext('2d');
  const scale = ICON_SIZE / BAG_PIXELS.length;
  BAG_PIXELS.forEach((row, y) => [...row].forEach((pixel, x) => {
    const color = BAG_COLORS[pixel];
    if (!color) return;
    context.fillStyle = color;
    context.fillRect(x * scale, y * scale, scale, scale);
  }));
  return canvas;
}

export function createItemIconFactory(document, tilePixels, tileSize) {
  const blockIcon = createBlockIconFactory(document, tilePixels, tileSize);
  return (item) => (item === Item.BAG ? paintBagIcon(document) : blockIcon(ITEMS[item].block));
}
