import { feetToBlocks } from '../world/scale.js';
import { Size, Species } from './species.js';

export const REFERENCE_BODY = Object.freeze({ height: 1.8, width: 0.6, eyeRatio: 0.9 });

const SMALL_FOLK_FEET = 3.1;
const HALFLING_FEET = 2.9;

function scaled(heightScale, widthScale) {
  return Object.freeze({ height: heightScale, width: widthScale });
}

function smallFrame(feet, widthScale) {
  return scaled(feetToBlocks(feet) / REFERENCE_BODY.height, widthScale);
}

const SPECIES_FRAMES = Object.freeze({
  [Species.HUMAN]: Object.freeze({ [Size.MEDIUM]: scaled(1, 1), [Size.SMALL]: smallFrame(SMALL_FOLK_FEET, 0.9) }),
  [Species.ELF]: Object.freeze({ [Size.MEDIUM]: scaled(1.01, 0.92) }),
  [Species.DWARF]: Object.freeze({ [Size.MEDIUM]: scaled(0.84, 1.15) }),
  [Species.ORC]: Object.freeze({ [Size.MEDIUM]: scaled(1.04, 1.1) }),
  [Species.HALFLING]: Object.freeze({ [Size.SMALL]: smallFrame(HALFLING_FEET, 0.92) }),
  [Species.GNOME]: Object.freeze({ [Size.SMALL]: smallFrame(SMALL_FOLK_FEET, 0.9) }),
  [Species.DRAGONBORN]: Object.freeze({ [Size.MEDIUM]: scaled(1.07, 1.12) }),
  [Species.TIEFLING]: Object.freeze({ [Size.MEDIUM]: scaled(1, 0.98), [Size.SMALL]: smallFrame(SMALL_FOLK_FEET, 0.88) }),
});

const DEFAULT_FRAME = scaled(1, 1);

function frameOf(species, size) {
  const frames = SPECIES_FRAMES[species];
  if (frames === undefined) return DEFAULT_FRAME;
  return frames[size] ?? Object.values(frames)[0];
}

export function bodyOf(scale) {
  const height = REFERENCE_BODY.height * scale.height;
  return Object.freeze({
    height,
    width: REFERENCE_BODY.width * scale.width,
    eyeHeight: height * REFERENCE_BODY.eyeRatio,
    scale,
  });
}

export function physiqueOf(species, size) {
  return bodyOf(frameOf(species, size));
}
