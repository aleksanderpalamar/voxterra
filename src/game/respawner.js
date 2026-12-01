import { findLandCenter, findSpawnPoint } from '../world/worldGenerator.js';
import { WORLD_ORIGIN } from '../world/worldOrigin.js';

export function createRespawner({ world, streamer, inspector, player }) {
  return async () => {
    const center = findLandCenter((x, z) => inspector.columnAt(x, z), WORLD_ORIGIN);
    player.teleport({ x: center.x + 0.5, y: player.position.y, z: center.z + 0.5 });
    await streamer.loadAround(center);
    player.teleport(findSpawnPoint(world, center.x, center.z));
  };
}
