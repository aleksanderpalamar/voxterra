import { ITEMS, Item } from '../inventory/items.js';
import { createBlockIconFactory } from './blockIcons.js';
import { WEAPON_ART } from './weaponIcons.js';
import { COIN_ART } from './coinIcons.js';
import { PRODUCE_ART } from './produceIcons.js';
import { ANIMAL_ART } from './animalIcons.js';
import { TOOL_ART } from './toolIcons.js';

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

const PIXEL_ART = Object.freeze({
  [Item.BAG]: Object.freeze({ pixels: BAG_PIXELS, colors: BAG_COLORS }),
  ...WEAPON_ART,
  ...COIN_ART,
  ...PRODUCE_ART,
  ...ANIMAL_ART,
  ...TOOL_ART,
});

function paintPixelIcon(document, { pixels, colors }) {
  const canvas = document.createElement('canvas');
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;
  const context = canvas.getContext('2d');
  const scale = ICON_SIZE / pixels.length;
  pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
    const color = colors[pixel];
    if (!color) return;
    context.fillStyle = color;
    context.fillRect(x * scale, y * scale, scale, scale);
  }));
  return canvas;
}

export function createItemIconFactory(document, tilePixels, tileSize) {
  const blockIcon = createBlockIconFactory(document, tilePixels, tileSize);
  return (item) => {
    const art = PIXEL_ART[item];
    return art === undefined ? blockIcon(ITEMS[item].block) : paintPixelIcon(document, art);
  };
}
