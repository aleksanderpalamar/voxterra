import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRespawner } from '../src/game/respawner.js';
import { BlockType } from '../src/world/blockTypes.js';
import { createFlatWorld } from './helpers.js';

test('o personagem vai para o destino antes de carregar, para o streamer ficar centrado lá', async () => {
  const world = createFlatWorld({ height: 16, groundY: 4, block: BlockType.GRASS });
  const player = {
    position: { x: 900.5, y: 40, z: 900.5 },
    teleport(position) { this.position = { ...position }; },
  };
  let positionDuringLoad = null;
  const streamer = { loadAround: async () => { positionDuringLoad = { ...player.position }; } };
  const inspector = { columnAt: () => ({ surfaceY: 40, surface: { top: BlockType.GRASS } }) };
  await createRespawner({ world, streamer, inspector, player })();
  assert.ok(Math.abs(positionDuringLoad.x - 900.5) > 100, 'ainda estava no local da morte durante o carregamento');
  assert.equal(player.position.y, 5);
});
