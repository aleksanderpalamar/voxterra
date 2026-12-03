import { ChestStorage } from '../storage/chestStorage.js';
import { ChestView } from '../ui/chestView.js';
import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { residentChestSettlement } from '../settlement/residentChests.js';
import { commitTheft } from '../social/thefts.js';
import { PLAYER_SUBJECT } from './townSession.js';
import { ChestSession } from './chestSession.js';
import { witnessesOf } from '../npc/witnesses.js';
import { createOcclusionQuery } from '../world/worldQueries.js';

function chestOwner(builder, position) {
  const settlementId = residentChestSettlement(builder.plansAround(position.x, position.z), position);
  if (settlementId === null) return null;
  const settlement = builder.atlas.settlement(settlementId);
  return { settlementId, factionId: settlement?.factionId ?? null };
}

export function createChestSession({ saved, autosave, inventory, world, builder, memory, residents, document, requireElement, createIcon }) {
  const isOccluding = createOcclusionQuery(world);
  const storage = ChestStorage.fromJSON(saved?.storage ?? null);
  autosave.setStorageSource(() => storage.toJSON());
  return new ChestSession({
    storage,
    inventory,
    world,
    view: new ChestView({ document, root: requireElement('chest-screen'), panel: requireElement('chest-panel'), createIcon }),
    ownerAt: (position) => chestOwner(builder, position),
    witnessesAt: (position) => witnessesOf(residents.simulation.active, position, isOccluding),
    onNotice: (notice) => inventory.onNotice(notice),
    onTheft: (owner, position) => {
      if (commitTheft(memory, PLAYER_SUBJECT, owner, position)) inventory.onNotice(InventoryNotice.CHEST_STOLEN);
    },
  });
}
