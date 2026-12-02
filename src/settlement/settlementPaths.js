import { Side, doorCell } from './buildingShape.js';

const DOOR_STEP = Object.freeze({
  [Side.NORTH]: [0, -1],
  [Side.SOUTH]: [0, 1],
  [Side.WEST]: [-1, 0],
  [Side.EAST]: [1, 0],
});

function insideRect(x, z, rect) {
  return x >= rect.minX && z >= rect.minZ && x < rect.minX + rect.width && z < rect.minZ + rect.depth;
}

function walk(from, to) {
  const cells = [];
  let [x, z] = from;
  const stepX = Math.sign(to[0] - x);
  const stepZ = Math.sign(to[1] - z);
  cells.push([x, z]);
  while (x !== to[0]) { x += stepX; cells.push([x, z]); }
  while (z !== to[1]) { z += stepZ; cells.push([x, z]); }
  return cells;
}

export function doorstep(building) {
  const door = doorCell(building);
  const [dx, dz] = DOOR_STEP[building.door];
  return [building.minX + door.lx + dx, building.minZ + door.lz + dz];
}

export const MAX_ENTRANCE_LENGTH = 8;

function isOpenGround(x, z, blocked) {
  return !blocked.some((rect) => insideRect(x, z, rect));
}

export function entranceCells(building, columnAt, blocked) {
  if (building.style.raise > 0) return [];
  const [stepX, stepZ] = DOOR_STEP[building.door];
  let [x, z] = doorstep(building);
  const cells = [];
  while (cells.length < MAX_ENTRANCE_LENGTH && isOpenGround(x, z, blocked) && columnAt(x, z).surfaceY > building.padY) {
    cells.push(Object.freeze({ x, z, padY: building.padY }));
    x += stepX;
    z += stepZ;
  }
  return cells;
}

export function pathCells(center, buildings, wellRect) {
  const blocked = [...buildings, wellRect];
  const seen = new Set();
  const cells = [];
  buildings.forEach((building) => walk(doorstep(building), [center.x, center.z]).forEach(([x, z]) => {
    const key = `${x},${z}`;
    if (seen.has(key) || blocked.some((rect) => insideRect(x, z, rect))) return;
    seen.add(key);
    cells.push(Object.freeze([x, z]));
  }));
  return Object.freeze(cells);
}
