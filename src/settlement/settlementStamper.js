import { BlockType } from '../world/blockTypes.js';
import { CHUNK_SIZE } from '../world/chunkLayout.js';
import { SEA_LEVEL } from '../world/terrainShape.js';
import { CLEARANCE_ABOVE, buildingBlockAt, buildingTop, wellBlockAt } from './buildingShape.js';
import { WELL_SIZE } from './settlementLayout.js';
import { doorstep } from './settlementPaths.js';
import { furnitureOf } from './furniture.js';
import { cropsOf } from './crops.js';
import { buildingProps } from './buildingProps.js';

const WELL_DEPTH = 1;
const ENTRANCE_HEADROOM = 3;
const WELL_HEADROOM = 3;
const PAVABLE = new Set([BlockType.GRASS, BlockType.DIRT, BlockType.SAND, BlockType.SNOW, BlockType.STONE]);

function overlap(chunk, rect) {
  const size = CHUNK_SIZE;
  const minX = Math.max(chunk.originX, rect.minX);
  const minZ = Math.max(chunk.originZ, rect.minZ);
  const maxX = Math.min(chunk.originX + size - 1, rect.minX + rect.width - 1);
  const maxZ = Math.min(chunk.originZ + size - 1, rect.minZ + rect.depth - 1);
  if (minX > maxX || minZ > maxZ) return null;
  return { minX, minZ, maxX, maxZ };
}

function eachColumn(area, visit) {
  for (let z = area.minZ; z <= area.maxZ; z += 1) for (let x = area.minX; x <= area.maxX; x += 1) visit(x, z);
}

function fillFoundation(target, x, z, surfaceY, padY, block) {
  for (let y = surfaceY + 1; y < padY; y += 1) target.setBlock(x, y, z, block);
}

function stampVolume(target, x, z, fromY, toY, blockAt) {
  for (let y = fromY; y <= Math.min(toY, target.height - 1); y += 1) {
    const block = blockAt(y);
    if (block !== null) target.setBlock(x, y, z, block);
  }
}

export class SettlementStamper {
  constructor(columnAt) {
    this.columnAt = columnAt;
  }

  stamp(target, plan) {
    plan.buildings.forEach((building) => this.stampBuilding(target, building));
    plan.buildings.forEach((building) => this.furnish(target, building));
    this.stampWell(target, plan);
    plan.entrances.forEach((cell) => this.carveEntrance(target, cell, plan.style.path));
    plan.paths.forEach(([x, z]) => this.pave(target, x, z, plan.style.path));
    plan.buildings.filter((building) => building.style.raise > 0).forEach((building) => this.stampStep(target, building));
    plan.lamps.forEach((lamp) => this.stampLamp(target, lamp, plan.style.lampPost));
    plan.buildings.flatMap(buildingProps).forEach((prop) => this.stampProp(target, prop));
  }

  stampBuilding(target, building) {
    const area = overlap(target, building);
    if (area === null) return;
    const top = building.padY + buildingTop(building) + (building.style.keepTerrainAbove ? 0 : CLEARANCE_ABOVE);
    eachColumn(area, (x, z) => {
      fillFoundation(target, x, z, this.columnAt(x, z).surfaceY, building.padY, building.style.foundation);
      const lx = x - building.minX;
      const lz = z - building.minZ;
      stampVolume(target, x, z, building.padY, top, (y) => buildingBlockAt(building, lx, y - building.padY, lz));
    });
  }

  furnish(target, building) {
    const floorY = building.padY + building.style.raise + 1;
    [...furnitureOf(building), ...cropsOf(building)].forEach(({ lx, lz, block, ly }) => {
      const x = building.minX + lx;
      const z = building.minZ + lz;
      if (overlap(target, { minX: x, minZ: z, width: 1, depth: 1 }) === null) return;
      target.setBlock(x, floorY + (ly ?? 0), z, block);
    });
  }

  stampLamp(target, { x, y, z }, post) {
    if (overlap(target, { minX: x, minZ: z, width: 1, depth: 1 }) === null) return;
    target.setBlock(x, y, z, post);
    target.setBlock(x, y + 1, z, BlockType.TORCH);
  }

  stampProp(target, { x, y, z, block }) {
    if (overlap(target, { minX: x, minZ: z, width: 1, depth: 1 }) === null) return;
    if (target.getBlock(x, y, z) !== BlockType.AIR) return;
    target.setBlock(x, y, z, block);
  }

  stampWell(target, { well, style }) {
    const area = overlap(target, { ...well, width: WELL_SIZE, depth: WELL_SIZE });
    if (area === null) return;
    eachColumn(area, (x, z) => {
      fillFoundation(target, x, z, this.columnAt(x, z).surfaceY, well.padY - WELL_DEPTH, style.foundation);
      const lx = x - well.minX;
      const lz = z - well.minZ;
      stampVolume(target, x, z, well.padY - WELL_DEPTH, well.padY + WELL_HEADROOM, (y) => wellBlockAt(lx, y - well.padY, lz));
    });
  }

  pave(target, x, z, block) {
    if (overlap(target, { minX: x, minZ: z, width: 1, depth: 1 }) === null) return;
    const { surfaceY } = this.columnAt(x, z);
    if (surfaceY <= SEA_LEVEL || !PAVABLE.has(target.getBlock(x, surfaceY, z))) return;
    target.setBlock(x, surfaceY, z, block);
  }

  carveEntrance(target, { x, z, padY }, floor) {
    if (overlap(target, { minX: x, minZ: z, width: 1, depth: 1 }) === null) return;
    target.setBlock(x, padY, z, floor);
    stampVolume(target, x, z, padY + 1, padY + ENTRANCE_HEADROOM, () => BlockType.AIR);
  }

  stampStep(target, building) {
    const [x, z] = doorstep(building);
    if (overlap(target, { minX: x, minZ: z, width: 1, depth: 1 }) === null) return;
    target.setBlock(x, building.padY + 1, z, building.style.floor);
    stampVolume(target, x, z, building.padY + 2, building.padY + 4, () => BlockType.AIR);
  }
}
