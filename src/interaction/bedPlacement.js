import { PlacementResult, evaluatePlacement, hasFace, placementPosition } from './blockInteraction.js';
import { BedPart, FACING_STEP, bedBlock, bedPartner } from '../world/beds.js';
import { BlockType } from '../world/blockTypes.js';

export function placeBed(world, hit, facing, occupiedBox) {
  if (!hasFace(hit)) return PlacementResult.INVALID_FACE;
  const foot = placementPosition(hit);
  const step = FACING_STEP[facing];
  const head = { x: foot.x + step.x, y: foot.y, z: foot.z + step.z };
  for (const cell of [foot, head]) {
    const result = evaluatePlacement(world, cell, occupiedBox);
    if (result !== PlacementResult.PLACED) return result;
  }
  world.setBlock(foot.x, foot.y, foot.z, bedBlock(BedPart.FOOT, facing));
  world.setBlock(head.x, head.y, head.z, bedBlock(BedPart.HEAD, facing));
  return PlacementResult.PLACED;
}

export function clearBedPartner(world, block, position) {
  const partner = bedPartner(block, position);
  if (partner === null) return;
  const { x, y, z } = partner.position;
  if (world.getBlock(x, y, z) === partner.block) world.setBlock(x, y, z, BlockType.AIR);
}
