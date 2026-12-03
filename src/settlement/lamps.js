import { SEA_LEVEL } from '../world/terrainShape.js';
import { doorstep } from './settlementPaths.js';
import { buildingProps } from './buildingProps.js';

const PLAZA_OFFSETS = Object.freeze([[-4, -4], [4, -4], [4, 4], [-4, 4]]);
const PATH_SPACING = 8;
const MIN_PATH_REACH = 7;
const MIN_GAP = 5;
const NEIGHBOURS = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);
const WELL_MARGIN = 2;
const LAMP_HEIGHT = 1;

function key(x, z) {
  return `${x},${z}`;
}

function insideRect(x, z, rect, margin) {
  return x >= rect.minX - margin && z >= rect.minZ - margin && x < rect.minX + rect.width + margin && z < rect.minZ + rect.depth + margin;
}

function reservedCells({ paths, entrances, buildings }) {
  return new Set([
    ...paths.map(([x, z]) => key(x, z)),
    ...entrances.map(({ x, z }) => key(x, z)),
    ...buildings.map((building) => key(...doorstep(building))),
  ]);
}

function makeIsOpen(layout, columnAt) {
  const reserved = reservedCells(layout);
  return (x, z) => !reserved.has(key(x, z))
    && !layout.buildings.some((building) => insideRect(x, z, building, 0))
    && !insideRect(x, z, layout.wellRect, WELL_MARGIN)
    && columnAt(x, z).surfaceY > SEA_LEVEL;
}

function plazaCandidates({ center }) {
  return PLAZA_OFFSETS.map(([dx, dz]) => [center.x + dx, center.z + dz]);
}

function pathCandidates({ center, paths }, isOpen) {
  return paths
    .filter(([x, z]) => {
      const reach = Math.abs(x - center.x) + Math.abs(z - center.z);
      return reach >= MIN_PATH_REACH && reach % PATH_SPACING === 0;
    })
    .map(([x, z]) => NEIGHBOURS.map(([dx, dz]) => [x + dx, z + dz]).find(([nx, nz]) => isOpen(nx, nz)))
    .filter((cell) => cell !== undefined);
}

function clashes(lamp, prop) {
  return lamp.x === prop.x && lamp.z === prop.z && prop.y >= lamp.y && prop.y <= lamp.y + LAMP_HEIGHT;
}

function farFromAll(cell, chosen) {
  return chosen.every(([x, z]) => Math.hypot(x - cell[0], z - cell[1]) >= MIN_GAP);
}

export function lampPosts(layout, columnAt) {
  const isOpen = makeIsOpen(layout, columnAt);
  const chosen = [];
  [...plazaCandidates(layout), ...pathCandidates(layout, isOpen)].forEach((cell) => {
    if (isOpen(...cell) && farFromAll(cell, chosen)) chosen.push(cell);
  });
  const props = layout.buildings.flatMap(buildingProps);
  return Object.freeze(chosen
    .map(([x, z]) => Object.freeze({ x, z, y: columnAt(x, z).surfaceY + 1 }))
    .filter((lamp) => !props.some((prop) => clashes(lamp, prop))));
}
