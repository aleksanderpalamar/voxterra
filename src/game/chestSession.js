import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { BlockType } from '../world/blockTypes.js';
import { ChestOverlay } from './chestOverlay.js';

const SPILL_LIFT = 0.5;

export class ChestSession {
  constructor({ storage, inventory, world, view, ownerAt, witnessesAt, onNotice, onTheft }) {
    Object.assign(this, { storage, inventory, world, view, ownerAt, witnessesAt, onNotice, onTheft });
    this.warned = null;
    inventory.onBlockBroken((block, position) => this.spill(block, position));
  }

  screenFor(target) {
    if (target === null) return null;
    const { x, y, z } = target.position;
    if (this.world.getBlock(x, y, z) !== BlockType.CHEST) return null;
    const owner = this.ownerAt(target.position);
    if (owner !== null && !this.insists(target.position)) return null;
    if (owner !== null && this.witnessesAt({ x, y, z }).length > 0) this.onTheft(owner, { x, y, z });
    return new ChestOverlay({ storage: this.storage, inventory: this.inventory, position: { x, y, z }, view: this.view });
  }

  insists(position) {
    const key = `${position.x},${position.y},${position.z}`;
    if (this.warned === key) {
      this.warned = null;
      return true;
    }
    this.warned = key;
    this.onNotice(InventoryNotice.CHEST_OWNED);
    return false;
  }

  spill(block, position) {
    if (block !== BlockType.CHEST) return;
    const { x, y, z } = position;
    this.storage.empty(position).forEach(({ item, count }) => {
      this.inventory.droppedItems.drop(item, count, { x: x + 0.5, y: y + SPILL_LIFT, z: z + 0.5 });
    });
  }
}
