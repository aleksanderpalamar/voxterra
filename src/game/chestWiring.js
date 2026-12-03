import { ChestStorage } from '../storage/chestStorage.js';
import { ChestView } from '../ui/chestView.js';
import { ChestSession } from './chestSession.js';

export function createChestSession({ saved, autosave, inventory, world, builder, document, requireElement, createIcon }) {
  const storage = ChestStorage.fromJSON(saved?.storage ?? null);
  autosave.setStorageSource(() => storage.toJSON());
  return new ChestSession({
    storage,
    inventory,
    world,
    view: new ChestView({ document, root: requireElement('chest-screen'), panel: requireElement('chest-panel'), createIcon }),
    isInsideSettlement: (position) => builder.isCleared(Math.floor(position.x), Math.floor(position.z), 0),
    onNotice: (notice) => inventory.onNotice(notice),
  });
}
