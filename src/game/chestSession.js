import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { ChestAccess, chestAccess } from '../storage/chestStorage.js';
import { BlockType } from '../world/blockTypes.js';
import { ChestOverlay } from './chestOverlay.js';

const SPILL_LIFT = 0.5;

export class ChestSession {
  constructor({ storage, inventory, world, view, isInsideSettlement, onNotice }) {
    Object.assign(this, { storage, inventory, world, view, isInsideSettlement, onNotice });
    inventory.onBlockBroken((block, position) => this.spill(block, position));
  }

  screenFor(target) {
    if (target === null) return null;
    const { x, y, z } = target.position;
    if (this.world.getBlock(x, y, z) !== BlockType.CHEST) return null;
    if (chestAccess(this.isInsideSettlement(target.position)) === ChestAccess.OWNED_BY_RESIDENTS) {
      this.onNotice(InventoryNotice.CHEST_OWNED);
      return null;
    }
    return new ChestOverlay({ storage: this.storage, inventory: this.inventory, position: { x, y, z }, view: this.view });
  }

  spill(block, position) {
    if (block !== BlockType.CHEST) return;
    const { x, y, z } = position;
    this.storage.empty(position).forEach(({ item, count }) => {
      this.inventory.droppedItems.drop(item, count, { x: x + 0.5, y: y + SPILL_LIFT, z: z + 0.5 });
    });
  }
}
