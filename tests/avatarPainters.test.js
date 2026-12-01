import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Surface } from '../src/appearance/avatarSkeleton.js';
import { BOX_FACES, BoxFace, isComposite, paintAvatarSurface } from '../src/render/avatarPainters.js';
import { AVATAR_TEXTURE_SIZE } from '../src/render/avatarPatterns.js';

const SKIN = 0xd9a882;
const HAIR = 0x5a3a22;
const SEED = 11;

function pixelAt(pixels, row, column) {
  const index = (row * AVATAR_TEXTURE_SIZE + column) * 4;
  return [...pixels.subarray(index, index + 4)];
}

function brightness([r, g, b]) {
  return r + g + b;
}

test('toda superfície pinta uma textura 8×8 opaca em todas as faces', () => {
  const colors = { base: 0x4a6fa5, trim: 0xd8b04a, skin: SKIN, hair: HAIR, boot: 0x3b2a1e };
  for (const surface of Object.values(Surface)) {
    for (const face of BOX_FACES) {
      const pixels = paintAvatarSurface(surface, colors, face, SEED);
      assert.equal(pixels.length, AVATAR_TEXTURE_SIZE * AVATAR_TEXTURE_SIZE * 4, `${surface}/${face}`);
      for (let index = 3; index < pixels.length; index += 4) assert.equal(pixels[index], 255);
    }
  }
});

test('o rosto tem olhos escuros sobre a pele e cabelo na testa', () => {
  const face = paintAvatarSurface(Surface.HEAD, { skin: SKIN, hair: HAIR }, BoxFace.FRONT, SEED);
  const cheek = pixelAt(face, 4, 3);
  for (const column of [2, 5]) assert.ok(brightness(pixelAt(face, 4, column)) < brightness(cheek) / 2, `olho na coluna ${column}`);
  assert.ok(brightness(pixelAt(face, 0, 3)) < brightness(cheek), 'franja de cabelo no topo');
});

test('braços terminam em mãos com a cor da pele e pernas em botas', () => {
  const arm = paintAvatarSurface(Surface.ARM, { base: 0x2e3f8f, skin: SKIN }, BoxFace.FRONT, SEED);
  const hand = pixelAt(arm, 7, 3);
  const sleeve = pixelAt(arm, 6, 3);
  assert.ok(sleeve[2] > sleeve[0], `manga até a mão ${sleeve}`);
  assert.ok(Math.abs(hand[0] - 0xd9) < 20 && Math.abs(hand[2] - 0x82) < 20, `mão ${hand}`);
  const leg = paintAvatarSurface(Surface.LEG, { base: 0x8a9099, boot: 0x3b2a1e }, BoxFace.FRONT, SEED);
  assert.ok(brightness(pixelAt(leg, 7, 3)) < brightness(pixelAt(leg, 2, 3)) / 2);
});

test('a pintura é determinística e só cabeça, tronco, braços e pernas variam por face', () => {
  const colors = { base: 0x5b6b2f };
  assert.deepEqual(paintAvatarSurface(Surface.CLOTH, colors, BoxFace.TOP, 3), paintAvatarSurface(Surface.CLOTH, colors, BoxFace.TOP, 3));
  assert.deepEqual([Surface.HEAD, Surface.TORSO, Surface.ARM, Surface.LEG, Surface.CLOTH].map(isComposite), [true, true, true, true, false]);
});
