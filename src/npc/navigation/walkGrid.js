import { BlockType, isSolidBlock } from '../../world/blockTypes.js';
import { hasShape } from '../../world/blockShapes.js';

const LEVEL_CHANGES = Object.freeze([0, 1, -1, -2]);
const STEPS = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);
const SURFACE_REACH = 12;
const SURFACE_OFFSETS = Object.freeze(Array.from({ length: SURFACE_REACH * 2 + 1 }, (_, i) => (i % 2 === 0 ? i / 2 : -(i + 1) / 2)));

export class WalkGrid {
  constructor({ getBlock, isLoaded }) {
    this.getBlock = getBlock;
    this.isLoaded = isLoaded;
  }

  blocksBody(x, y, z) {
    const block = this.getBlock(x, y, z);
    return isSolidBlock(block) || block === BlockType.WATER;
  }

  blocksHead(x, y, z) {
    const block = this.getBlock(x, y, z);
    return (isSolidBlock(block) && !hasShape(block)) || block === BlockType.WATER;
  }

  isFloor(x, y, z) {
    const block = this.getBlock(x, y, z);
    return isSolidBlock(block) && !hasShape(block);
  }

  canStand(x, y, z) {
    return this.isFloor(x, y - 1, z) && !this.blocksBody(x, y, z) && !this.blocksHead(x, y + 1, z);
  }

  standAt(x, z, nearY) {
    if (!this.isLoaded(x, z)) return null;
    const y = LEVEL_CHANGES.map((change) => nearY + change).find((level) => this.canStand(x, level, z));
    return y === undefined ? null : y;
  }

  surfaceNear(x, z, nearY) {
    if (!this.isLoaded(x, z)) return null;
    const y = SURFACE_OFFSETS.map((offset) => nearY + offset).find((level) => this.canStand(x, level, z));
    return y === undefined ? null : y;
  }

  neighbours(cell) {
    return STEPS.flatMap(([dx, dz]) => {
      const x = cell.x + dx;
      const z = cell.z + dz;
      const y = this.standAt(x, z, cell.y);
      if (y === null || (y > cell.y && this.blocksHead(cell.x, cell.y + 2, cell.z))) return [];
      return [{ x, y, z }];
    });
  }
}
