import { averageLinearColor, blockAlbedo } from '../../lighting/albedo.js';
import { FaceDirection } from '../faceDefinitions.js';
import { tileFor } from '../blockTiles.js';

const FACE_DIRECTIONS = Object.freeze({ top: FaceDirection.TOP, side: FaceDirection.FRONT, bottom: FaceDirection.BOTTOM });

export function createTileAlbedo(tiles) {
  const colors = new Map();
  const colorOf = (tile) => {
    if (!colors.has(tile)) colors.set(tile, averageLinearColor(tiles[tile]));
    return colors.get(tile);
  };
  return (blockType) => blockAlbedo((face) => colorOf(tileFor(blockType, FACE_DIRECTIONS[face])));
}
