import { hashText } from '../society/seeding.js';
import { BuildingKind } from '../settlement/architectureStyles.js';
import { Species } from './species.js';
import { isFurnished } from '../settlement/furniture.js';

export const HERD_SIZE = 3;
const HERD_SPECIES = Object.freeze([Species.SHEEP, Species.COW, Species.CHICKEN]);

function rangeOf({ minX, minZ, width, depth }) {
  return Object.freeze({ minX: minX + 1, minZ: minZ + 1, maxX: minX + width - 2, maxZ: minZ + depth - 2 });
}

function freeCells(pen, range) {
  const cells = [];
  for (let z = range.minZ; z <= range.maxZ; z += 1) {
    for (let x = range.minX; x <= range.maxX; x += 1) if (!isFurnished(pen, x - pen.minX, z - pen.minZ)) cells.push([x, z]);
  }
  return cells;
}

function spawnIn(cells, index, floorY) {
  const [x, z] = cells[(index * 7 + Math.floor(cells.length / 2)) % cells.length];
  return Object.freeze({ x: x + 0.5, y: floorY, z: z + 0.5 });
}

function herdOf(plan, pen, penIndex) {
  const species = HERD_SPECIES[hashText(`${plan.settlementId}:pen:${penIndex}`) % HERD_SPECIES.length];
  const range = rangeOf(pen);
  const floorY = pen.padY + pen.style.raise + 1;
  const cells = freeCells(pen, range);
  return Array.from({ length: HERD_SIZE }, (_, index) => Object.freeze({
    id: `${plan.settlementId}:pen:${penIndex}:${index}`,
    species,
    range,
    spawn: spawnIn(cells, index, floorY),
  }));
}

export function penHerds(plan) {
  return plan.buildings.filter((building) => building.kind === BuildingKind.PEN).flatMap((pen, index) => herdOf(plan, pen, index));
}
