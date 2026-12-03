import { hashText } from '../society/seeding.js';
import { BuildingKind } from '../settlement/architectureStyles.js';
import { Species } from './species.js';

export const HERD_SIZE = 3;
const HERD_SPECIES = Object.freeze([Species.SHEEP, Species.COW, Species.CHICKEN]);

function rangeOf({ minX, minZ, width, depth }) {
  return Object.freeze({ minX: minX + 1, minZ: minZ + 1, maxX: minX + width - 2, maxZ: minZ + depth - 2 });
}

function spawnIn(range, index, floorY) {
  const span = range.maxX - range.minX + 1;
  return Object.freeze({ x: range.minX + ((index * 3) % span) + 0.5, y: floorY, z: range.minZ + 1 + (index % 2) + 0.5 });
}

function herdOf(plan, pen, penIndex) {
  const species = HERD_SPECIES[hashText(`${plan.settlementId}:pen:${penIndex}`) % HERD_SPECIES.length];
  const range = rangeOf(pen);
  const floorY = pen.padY + pen.style.raise + 1;
  return Array.from({ length: HERD_SIZE }, (_, index) => Object.freeze({
    id: `${plan.settlementId}:pen:${penIndex}:${index}`,
    species,
    range,
    spawn: spawnIn(range, index, floorY),
  }));
}

export function penHerds(plan) {
  return plan.buildings.filter((building) => building.kind === BuildingKind.PEN).flatMap((pen, index) => herdOf(plan, pen, index));
}
