import { VoxelCollider } from '../physics/voxelCollider.js';
import { createCollisionQuery, createShapeQuery } from '../world/worldQueries.js';
import { chunkCoordinate } from '../world/chunkLayout.js';
import { ResidentSimulation } from '../npc/residentSimulation.js';
import { ResidentsView } from '../render/residentsView.js';
import { ResidentLabel } from '../hud/residentLabel.js';
import { ResidentsSession } from './residentsSession.js';

export function createResidentsSession({ scene, world, builder, document, requireElement }) {
  const groundAt = (x, z) => {
    const surface = world.findSurfaceY(Math.floor(x), Math.floor(z));
    return surface === null ? null : surface + 1;
  };
  const simulation = new ResidentSimulation({
    builder,
    collider: new VoxelCollider(createCollisionQuery(world), createShapeQuery(world)),
    groundAt,
    isLoaded: (x, z) => world.getChunk(chunkCoordinate(x), chunkCoordinate(z)) !== null,
  });
  return new ResidentsSession({
    simulation,
    view: new ResidentsView(scene),
    label: new ResidentLabel(requireElement('resident-label'), document),
  });
}
