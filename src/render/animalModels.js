import { Species } from '../animals/species.js';

function part(size, at, color) {
  return Object.freeze({ size, at, color });
}

function fourLegs(width, height, halfX, halfZ, color) {
  const y = height / 2;
  return [[-halfX, -halfZ], [halfX, -halfZ], [-halfX, halfZ], [halfX, halfZ]].map(([x, z]) => part([width, height, width], [x, y, z], color));
}

const MODELS = Object.freeze({
  [Species.SHEEP]: Object.freeze({
    body: [part([0.8, 0.6, 1.0], [0, 0.75, 0.05], 0xece8dc), part([0.38, 0.38, 0.36], [0, 0.98, -0.6], 0x3a332c)],
    legs: fourLegs(0.18, 0.45, 0.25, 0.3, 0x3a332c),
  }),
  [Species.COW]: Object.freeze({
    body: [
      part([0.9, 0.75, 1.3], [0, 0.98, 0.05], 0x6b4426),
      part([0.5, 0.5, 0.45], [0, 1.15, -0.8], 0x5a3a20),
      part([0.32, 0.18, 0.06], [0, 1.0, -1.04], 0xe8a8a0),
      part([0.7, 0.08, 0.08], [0, 1.45, -0.8], 0xd8d0c0),
    ],
    legs: fourLegs(0.22, 0.6, 0.3, 0.45, 0x4a2e18),
  }),
  [Species.CHICKEN]: Object.freeze({
    body: [
      part([0.34, 0.34, 0.44], [0, 0.42, 0.02], 0xfaf8f2),
      part([0.22, 0.26, 0.2], [0, 0.66, -0.22], 0xfaf8f2),
      part([0.1, 0.06, 0.1], [0, 0.66, -0.37], 0xe8a830),
      part([0.06, 0.1, 0.12], [0, 0.82, -0.22], 0xc8322a),
    ],
    legs: fourLegs(0.05, 0.25, 0.08, 0.02, 0xe8a830).slice(0, 2),
  }),
});

export function animalParts(species) {
  return MODELS[species];
}
