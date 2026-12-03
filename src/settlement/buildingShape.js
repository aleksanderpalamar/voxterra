import { BlockType } from '../world/blockTypes.js';
import { RoofShape } from './architectureStyles.js';

export const Side = Object.freeze({
  NORTH: 'north',
  SOUTH: 'south',
  EAST: 'east',
  WEST: 'west',
});

export const CLEARANCE_ABOVE = 4;
const WINDOW_LEVEL = 2;
const DOOR_HEIGHT = 2;
const MIN_WINDOW_WALL = 5;
const SIGN_LEVEL = DOOR_HEIGHT + 1;
const LANTERN_LEVEL = 2;

export function doorCell({ width, depth, door }) {
  const midX = Math.floor(width / 2);
  const midZ = Math.floor(depth / 2);
  if (door === Side.NORTH) return { lx: midX, lz: 0 };
  if (door === Side.SOUTH) return { lx: midX, lz: depth - 1 };
  if (door === Side.WEST) return { lx: 0, lz: midZ };
  return { lx: width - 1, lz: midZ };
}

function inset(lx, lz, width, depth, amount) {
  return lx >= amount && lz >= amount && lx <= width - 1 - amount && lz <= depth - 1 - amount;
}

function onRing(lx, lz, width, depth, amount) {
  if (!inset(lx, lz, width, depth, amount)) return false;
  return lx === amount || lz === amount || lx === width - 1 - amount || lz === depth - 1 - amount;
}

function isCorner(lx, lz, width, depth) {
  return (lx === 0 || lx === width - 1) && (lz === 0 || lz === depth - 1);
}

function isDoorway(building, lx, lz, reach) {
  const door = doorCell(building);
  const steps = Math.abs(lx - door.lx) + Math.abs(lz - door.lz);
  const aligned = lx === door.lx || lz === door.lz;
  return aligned && steps <= reach;
}

function isWindow(building, lx, lz) {
  const { width, depth } = building;
  if (isDoorway(building, lx, lz, 0)) return false;
  const alongX = (lz === 0 || lz === depth - 1) && width >= MIN_WINDOW_WALL && lx === Math.floor(width / 2);
  const alongZ = (lx === 0 || lx === width - 1) && depth >= MIN_WINDOW_WALL && lz === Math.floor(depth / 2);
  return alongX || alongZ;
}

export function roofLayers({ width, depth, style }) {
  if (style.roofShape === RoofShape.NONE) return 0;
  if (style.roofShape === RoofShape.FLAT) return 1;
  return Math.ceil(Math.min(width, depth) / 2);
}

export function buildingTop(building) {
  return building.style.raise + building.style.wallHeight + roofLayers(building);
}

function isBesideDoor(building, lx, lz) {
  const door = doorCell(building);
  const besideX = (building.door === Side.NORTH || building.door === Side.SOUTH) && lz === door.lz && lx === door.lx + 1;
  const besideZ = (building.door === Side.EAST || building.door === Side.WEST) && lx === door.lx && lz === door.lz + 1;
  return besideX || besideZ;
}

function isBackWallMiddle({ width, depth, door }, lx, lz) {
  const back = {
    [Side.SOUTH]: [Math.floor(width / 2), 0],
    [Side.NORTH]: [Math.floor(width / 2), depth - 1],
    [Side.EAST]: [0, Math.floor(depth / 2)],
    [Side.WEST]: [width - 1, Math.floor(depth / 2)],
  }[door];
  return lx === back[0] && lz === back[1];
}

function detailBlock(building, lx, level, lz) {
  const { style, width, depth } = building;
  if (style.signboard && level === SIGN_LEVEL && isDoorway(building, lx, lz, 0)) return BlockType.SIGN;
  if (style.armory && level === WINDOW_LEVEL && isBackWallMiddle(building, lx, lz)) return BlockType.WEAPON_RACK;
  if (style.lantern && level === LANTERN_LEVEL && isBesideDoor(building, lx, lz)) return BlockType.LANTERN;
  if (style.lookout && level === style.wallHeight - 1 && !isCorner(lx, lz, width, depth)) return BlockType.AIR;
  return null;
}

function wallBlock(building, lx, level, lz) {
  const { width, depth, style } = building;
  if (!onRing(lx, lz, width, depth, 0)) return BlockType.AIR;
  if (level <= DOOR_HEIGHT && isDoorway(building, lx, lz, 0)) return BlockType.AIR;
  const detail = detailBlock(building, lx, level, lz);
  if (detail !== null) return detail;
  if (level === WINDOW_LEVEL && isWindow(building, lx, lz)) return BlockType.AIR;
  return isCorner(lx, lz, width, depth) ? style.corner : style.wall;
}

function roofBlock(building, lx, layer, lz) {
  const { width, depth, style } = building;
  if (style.roofShape === RoofShape.FLAT) return layer === 0 ? style.roof : null;
  if (style.roofShape === RoofShape.PYRAMID) return inset(lx, lz, width, depth, layer) ? style.roof : null;
  if (!onRing(lx, lz, width, depth, layer)) return null;
  if (layer === 0 && isDoorway(building, lx, lz, 0)) return BlockType.AIR;
  return style.roof;
}

function aboveBlock(building) {
  return building.style.keepTerrainAbove ? null : BlockType.AIR;
}

function battlementBlock(building, lx, layer, lz) {
  const { style, width, depth } = building;
  if (!style.lookout || style.roofShape !== RoofShape.FLAT || layer !== 1) return null;
  return isCorner(lx, lz, width, depth) ? style.corner : null;
}

function stiltBlock(building, lx, ly, lz) {
  if (ly === 0) return null;
  return isCorner(lx, lz, building.width, building.depth) ? building.style.corner : BlockType.AIR;
}

export function buildingBlockAt(building, lx, ly, lz) {
  const { style } = building;
  if (ly < style.raise) return stiltBlock(building, lx, ly, lz);
  if (ly === style.raise) return style.floor;
  const level = ly - style.raise;
  if (level <= style.wallHeight) return wallBlock(building, lx, level, lz);
  const layer = level - style.wallHeight - 1;
  const battlement = battlementBlock(building, lx, layer, lz);
  if (battlement !== null) return battlement;
  if (layer >= roofLayers(building)) return aboveBlock(building);
  return roofBlock(building, lx, layer, lz) ?? (inset(lx, lz, building.width, building.depth, 1) ? BlockType.AIR : aboveBlock(building));
}

export function wellBlockAt(lx, ly, lz) {
  const center = lx === 1 && lz === 1;
  if (ly <= 0) return center ? BlockType.WATER : BlockType.COBBLESTONE;
  if (ly === 1) return center ? BlockType.AIR : BlockType.COBBLESTONE;
  return BlockType.AIR;
}
