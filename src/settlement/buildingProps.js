import { isSolidBlock } from '../world/blockTypes.js';
import { WallProp, wallPropBlock } from '../world/wallProps.js';
import { Side, buildingBlockAt, doorCell } from './buildingShape.js';

const SIGN_LEVEL = 3;
const LANTERN_LEVEL = 3;
const RACK_LEVEL = 2;

const OUTWARD = Object.freeze({
  [Side.NORTH]: [0, -1], [Side.SOUTH]: [0, 1], [Side.EAST]: [1, 0], [Side.WEST]: [-1, 0],
});

const ALONG_WALL = Object.freeze({
  [Side.NORTH]: [1, 0], [Side.SOUTH]: [1, 0], [Side.EAST]: [0, 1], [Side.WEST]: [0, 1],
});

function offset([lx, lz], [dx, dz]) {
  return [lx + dx, lz + dz];
}

function backWallMiddle({ width, depth, door }) {
  return {
    [Side.SOUTH]: [Math.floor(width / 2), 0],
    [Side.NORTH]: [Math.floor(width / 2), depth - 1],
    [Side.EAST]: [0, Math.floor(depth / 2)],
    [Side.WEST]: [width - 1, Math.floor(depth / 2)],
  }[door];
}

function placed(building, prop, cell, support, level) {
  const ly = building.style.raise + level;
  const wall = buildingBlockAt(building, support[0], ly, support[1]);
  if (wall === null || !isSolidBlock(wall)) return null;
  return Object.freeze({
    prop,
    x: building.minX + cell[0],
    y: building.padY + ly,
    z: building.minZ + cell[1],
    block: wallPropBlock(prop, building.door),
  });
}

function signOf(building) {
  const door = doorCell(building);
  const support = [door.lx, door.lz];
  return placed(building, WallProp.SIGN, offset(support, OUTWARD[building.door]), support, SIGN_LEVEL);
}

function lanternOf(building) {
  const door = doorCell(building);
  const support = offset([door.lx, door.lz], ALONG_WALL[building.door]);
  return placed(building, WallProp.LANTERN, offset(support, OUTWARD[building.door]), support, LANTERN_LEVEL);
}

function rackOf(building) {
  const support = backWallMiddle(building);
  return placed(building, WallProp.WEAPON_RACK, offset(support, OUTWARD[building.door]), support, RACK_LEVEL);
}

export function buildingProps(building) {
  const { style } = building;
  return [
    style.signboard ? signOf(building) : null,
    style.lantern ? lanternOf(building) : null,
    style.armory ? rackOf(building) : null,
  ].filter((prop) => prop !== null);
}
