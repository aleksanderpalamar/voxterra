import { Surface } from '../appearance/avatarSkeleton.js';
import { paintPattern, rgb } from './avatarPatterns.js';
import { shade } from './paintKit.js';

export const BoxFace = Object.freeze({
  RIGHT: 'right',
  LEFT: 'left',
  TOP: 'top',
  BOTTOM: 'bottom',
  BACK: 'back',
  FRONT: 'front',
});

export const BOX_FACES = Object.freeze([BoxFace.RIGHT, BoxFace.LEFT, BoxFace.TOP, BoxFace.BOTTOM, BoxFace.BACK, BoxFace.FRONT]);

const EYE_COLUMNS = Object.freeze([2, 5]);
const SIDE_FACES = new Set([BoxFace.RIGHT, BoxFace.LEFT, BoxFace.BACK, BoxFace.FRONT]);

function overlay(base, top, rows) {
  const width = base.size * 4;
  base.pixels.set(top.pixels.subarray(rows[0] * width, rows[1] * width), rows[0] * width);
  return base;
}

function paintFace(colors, seed) {
  const canvas = overlay(paintPattern('skin', colors.skin, seed), paintPattern('hair', colors.hair, seed), [0, 2]);
  const hair = rgb(colors.hair);
  const skin = rgb(colors.skin);
  [0, 1, 6, 7].forEach((column) => canvas.set(2, column, hair));
  EYE_COLUMNS.forEach((column) => {
    canvas.set(3, column, shade(hair, 0.75));
    canvas.set(3, column + (column < 4 ? -1 : 1), shade(hair, 0.75));
    canvas.set(4, column, [36, 34, 44]);
  });
  canvas.set(5, 3, shade(skin, 0.88));
  canvas.set(5, 4, shade(skin, 0.88));
  canvas.set(6, 3, shade(skin, 0.68));
  canvas.set(6, 4, shade(skin, 0.68));
  return canvas;
}

function paintHead(colors, face, seed) {
  if (face === BoxFace.FRONT) return paintFace(colors, seed);
  if (face === BoxFace.TOP || face === BoxFace.BACK) return paintPattern('hair', colors.hair, seed);
  if (face === BoxFace.BOTTOM) return paintPattern('skin', colors.skin, seed);
  return overlay(paintPattern('skin', colors.skin, seed), paintPattern('hair', colors.hair, seed), [0, 3]);
}

function paintTorso(colors, face, seed) {
  const canvas = paintPattern('cloth', colors.base, seed);
  if (!SIDE_FACES.has(face)) return canvas;
  const belt = overlay(canvas, paintPattern('leather', colors.trim, seed), [6, 7]);
  if (face !== BoxFace.FRONT) return belt;
  [2, 3, 4, 5].forEach((column) => belt.set(0, column, rgb(colors.trim)));
  belt.set(6, 3, shade(rgb(colors.trim), 1.35));
  belt.set(6, 4, shade(rgb(colors.trim), 1.35));
  return belt;
}

function paintLimb(colors, face, seed, end) {
  const { base, [end.key]: endColor } = colors;
  if (face === BoxFace.TOP) return paintPattern(end.basePattern, base, seed);
  if (face === BoxFace.BOTTOM) return paintPattern(end.pattern, endColor, seed);
  return overlay(paintPattern(end.basePattern, base, seed), paintPattern(end.pattern, endColor, seed), end.rows);
}

const HAND = Object.freeze({ key: 'skin', pattern: 'skin', basePattern: 'cloth', rows: Object.freeze([7, 8]) });
const BOOT = Object.freeze({ key: 'boot', pattern: 'leather', basePattern: 'cloth', rows: Object.freeze([6, 8]) });

const COMPOSITE_PAINTERS = Object.freeze({
  [Surface.HEAD]: paintHead,
  [Surface.TORSO]: paintTorso,
  [Surface.ARM]: (colors, face, seed) => paintLimb(colors, face, seed, HAND),
  [Surface.LEG]: (colors, face, seed) => paintLimb(colors, face, seed, BOOT),
});

export function isComposite(surface) {
  return COMPOSITE_PAINTERS[surface] !== undefined;
}

export function paintAvatarSurface(surface, colors, face, seed) {
  const composite = COMPOSITE_PAINTERS[surface];
  const canvas = composite ? composite(colors, face, seed) : paintPattern(surface, colors.base, seed);
  return canvas.pixels;
}
