import { createRandom } from '../core/random.js';
import { OPAQUE, jitter, shade } from './paintKit.js';

export const AVATAR_TEXTURE_SIZE = 8;

export function rgb(color) {
  return [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
}

export function createCanvas(seed) {
  const size = AVATAR_TEXTURE_SIZE;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const random = createRandom(seed);
  const set = (row, column, color) => {
    const index = (row * size + column) * 4;
    pixels[index] = color[0];
    pixels[index + 1] = color[1];
    pixels[index + 2] = color[2];
    pixels[index + 3] = OPAQUE;
  };
  return { pixels, random, set, size };
}

export function fill(canvas, color, amount, rows = [0, canvas.size]) {
  for (let row = rows[0]; row < rows[1]; row += 1) {
    for (let column = 0; column < canvas.size; column += 1) canvas.set(row, column, jitter(color, canvas.random, amount));
  }
}

const PATTERNS = Object.freeze({
  skin: (canvas, color) => fill(canvas, color, 0.03),
  bone: (canvas, color) => fill(canvas, color, 0.04),
  cloth: (canvas, color) => {
    fill(canvas, color, 0.05);
    for (let row = 0; row < canvas.size; row += 1) {
      for (let column = (row % 2) * 2; column < canvas.size; column += 4) canvas.set(row, column, shade(color, 0.88));
    }
  },
  hair: (canvas, color) => {
    fill(canvas, color, 0.1);
    for (let column = 1; column < canvas.size; column += 3) {
      for (let row = 0; row < canvas.size; row += 1) canvas.set(row, column, jitter(shade(color, 0.8), canvas.random, 0.06));
    }
  },
  leather: (canvas, color) => {
    fill(canvas, color, 0.1);
    for (let index = 0; index < 6; index += 1) {
      canvas.set(Math.floor(canvas.random() * canvas.size), Math.floor(canvas.random() * canvas.size), shade(color, 0.75));
    }
  },
  metal: (canvas, color) => {
    for (let row = 0; row < canvas.size; row += 1) fill(canvas, shade(color, 1.12 - row * 0.03), 0.03, [row, row + 1]);
    canvas.set(1, 1, shade(color, 1.3));
    canvas.set(1, canvas.size - 2, shade(color, 1.3));
  },
  wood: (canvas, color) => {
    fill(canvas, color, 0.06);
    for (let row = 0; row < canvas.size; row += 1) {
      for (let column = row % 3; column < canvas.size; column += 3) canvas.set(row, column, shade(color, 0.82));
    }
  },
  leaf: (canvas, color) => {
    fill(canvas, color, 0.22);
    for (let index = 0; index < 10; index += 1) {
      canvas.set(Math.floor(canvas.random() * canvas.size), Math.floor(canvas.random() * canvas.size), shade(color, 0.65));
    }
  },
  glow: (canvas, color) => {
    fill(canvas, shade(color, 1.15), 0.05);
    fill(canvas, shade(color, 1.5), 0.02, [3, 5]);
  },
});

export function paintPattern(pattern, color, seed) {
  const canvas = createCanvas(seed);
  PATTERNS[pattern](canvas, rgb(color));
  return canvas;
}
