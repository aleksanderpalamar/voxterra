import { isFurnished } from '../settlement/furniture.js';
import { residentBedsOf } from '../settlement/residentBeds.js';
import { homeOf } from './places.js';

const MATTRESS_HEIGHT = 0.78;
const HEADBOARD_INSET = 0.1;
const FOOTBOARD_INSET = 0.5;
const HEADBOARD_REACH = 1.5;
const OCCUPIED_HEIGHT = 2;
const NEIGHBOURS = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);

function isFreeFloor(building, x, z) {
  const lx = x - building.minX;
  const lz = z - building.minZ;
  const inside = lx > 0 && lz > 0 && lx < building.width - 1 && lz < building.depth - 1;
  return inside && !isFurnished(building, lx, lz);
}

function bedsideOf(building, bed) {
  const cell = [bed.foot, bed.head]
    .flatMap(({ x, z }) => NEIGHBOURS.map(([dx, dz]) => [x + dx, z + dz]))
    .find(([x, z]) => isFreeFloor(building, x, z));
  if (cell === undefined) return null;
  return Object.freeze({ x: cell[0] + 0.5, y: bed.foot.y, z: cell[1] + 0.5, building });
}

function homesWithResidents(plan, residents) {
  const homes = new Map();
  [...residents].sort((a, b) => a.index - b.index).forEach((npc) => {
    const home = homeOf(plan, npc);
    if (home === null) return;
    homes.set(home, [...(homes.get(home) ?? []), npc]);
  });
  return homes;
}

export function bedAssignments(plan, residents) {
  const assigned = new Map();
  homesWithResidents(plan, residents).forEach((mates, building) => {
    const beds = residentBedsOf(building)
      .map((bed) => ({ bed, bedside: bedsideOf(building, bed) }))
      .filter(({ bedside }) => bedside !== null);
    mates.slice(0, beds.length).forEach((npc, index) => assigned.set(npc.id, Object.freeze({ ...beds[index], building })));
  });
  return assigned;
}

export function lyingPose({ foot, head }, height) {
  const dx = head.x - foot.x;
  const dz = head.z - foot.z;
  const along = Math.max(-FOOTBOARD_INSET, HEADBOARD_REACH - HEADBOARD_INSET - height);
  return Object.freeze({
    position: Object.freeze({ x: foot.x + 0.5 + dx * along, y: foot.y + MATTRESS_HEIGHT, z: foot.z + 0.5 + dz * along }),
    yaw: Math.atan2(dx, dz),
  });
}

function covers(cell, { x, y, z }) {
  return Math.floor(x) === cell.x && Math.floor(z) === cell.z && y >= cell.y - 1 && y < cell.y + OCCUPIED_HEIGHT;
}

export function isBedOccupied(bed, obstacles) {
  return obstacles.some(({ position }) => covers(bed.foot, position) || covers(bed.head, position));
}
