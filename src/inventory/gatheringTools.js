import { BlockType, LOG_BLOCKS } from '../world/blockTypes.js';
import { Item } from './items.js';

const REQUIRED_TOOLS = new Map([
  ...[...LOG_BLOCKS].map((block) => [block, Item.AXE]),
  [BlockType.STONE, Item.PICKAXE],
  [BlockType.DIRT, Item.SHOVEL],
  [BlockType.GRASS, Item.SHOVEL],
]);

export function requiredTool(block) {
  return REQUIRED_TOOLS.get(block) ?? null;
}

export function missingTool(block, held) {
  const tool = requiredTool(block);
  return tool === null || tool === held ? null : tool;
}
