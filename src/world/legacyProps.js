import { BlockType } from './blockTypes.js';
import { wallPropOf } from './wallProps.js';

const LEGACY_PROPS = new Set([BlockType.LEGACY_SIGN, BlockType.LEGACY_WEAPON_RACK, BlockType.LEGACY_LANTERN]);

export function hasLegacyProps(blocks) {
  return blocks.some((block) => LEGACY_PROPS.has(block));
}

function upgradedBlock(saved, fresh) {
  if (LEGACY_PROPS.has(saved)) return fresh;
  if (saved === BlockType.AIR && wallPropOf(fresh) !== null) return fresh;
  return saved;
}

export function upgradeLegacyProps(saved, fresh) {
  return saved.map((block, index) => upgradedBlock(block, fresh[index]));
}
