import { VoxelCollider } from '../physics/voxelCollider.js';
import { createCollisionQuery, createShapeQuery } from '../world/worldQueries.js';
import { chunkCoordinate } from '../world/chunkLayout.js';
import { AnimalSimulation } from '../animals/animalSimulation.js';
import { OwnedAnimals } from '../animals/ownedAnimals.js';
import { ProduceLedger } from '../animals/produceLedger.js';
import { AnimalsView } from '../render/animalsView.js';
import { AnimalsSession } from './animalsSession.js';

export function createAnimalsSession({ scene, world, builder, saved, autosave, inventory, clock }) {
  const owned = OwnedAnimals.fromJSON(saved?.animals?.owned ?? null);
  const ledger = ProduceLedger.fromJSON(saved?.animals?.produce ?? null);
  autosave.setAnimalsSource(() => ({ owned: owned.toJSON(), produce: ledger.toJSON() }));
  const simulation = new AnimalSimulation({
    builder,
    owned,
    collider: new VoxelCollider(createCollisionQuery(world), createShapeQuery(world)),
    isLoaded: (x, z) => world.getChunk(chunkCoordinate(x), chunkCoordinate(z)) !== null,
  });
  return new AnimalsSession({
    simulation,
    view: new AnimalsView(scene),
    ledger,
    owned,
    inventory,
    clock,
    onNotice: (notice) => inventory.onNotice(notice),
  });
}
