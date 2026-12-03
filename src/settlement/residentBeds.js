import { BedPart, bedAnchor, bedBlock, bedPartOf } from '../world/beds.js';
import { buildingContaining } from './buildingLookup.js';
import { furnitureOf } from './furniture.js';

export function residentBedsOf(building) {
  const floorY = building.padY + building.style.raise + 1;
  return furnitureOf(building)
    .filter(({ block }) => bedPartOf(block)?.part === BedPart.HEAD)
    .map(({ lx, lz, block }) => {
      const head = { x: building.minX + lx, y: floorY, z: building.minZ + lz };
      return Object.freeze({ head, foot: bedAnchor(block, head), facing: bedPartOf(block).facing });
    });
}

function samePosition(a, b) {
  return a.x === b.x && a.y === b.y && a.z === b.z;
}

export function isResidentBed(plans, anchor, facing) {
  const found = buildingContaining(plans, anchor.x, anchor.z);
  if (found === null) return false;
  return residentBedsOf(found.building).some((bed) => samePosition(bed.foot, anchor) && bed.facing === facing);
}

export function isBedIntact(getBlock, { head, foot, facing }) {
  return getBlock(head.x, head.y, head.z) === bedBlock(BedPart.HEAD, facing)
    && getBlock(foot.x, foot.y, foot.z) === bedBlock(BedPart.FOOT, facing);
}
