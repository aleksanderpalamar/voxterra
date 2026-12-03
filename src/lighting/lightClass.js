import { wallPropOf, WallProp } from '../world/wallProps.js';
import { BlockType, RenderLayer, isOpaqueBlock, isSolidBlock, renderLayerOf } from '../world/blockTypes.js';

export const LightClass = Object.freeze({
  EMPTY: 0,
  OPAQUE: 1,
  FOLIAGE: 2,
  WATER: 3,
  EMISSIVE: 4,
});

const EMITTERS = new Set([BlockType.CAMPFIRE, BlockType.TORCH, BlockType.LEGACY_LANTERN]);

export function lightClassOf(type) {
  if (EMITTERS.has(type) || wallPropOf(type)?.prop === WallProp.LANTERN) return LightClass.EMISSIVE;
  if (renderLayerOf(type) === RenderLayer.WATER) return LightClass.WATER;
  if (!isSolidBlock(type)) return LightClass.EMPTY;
  return isOpaqueBlock(type) ? LightClass.OPAQUE : LightClass.FOLIAGE;
}
