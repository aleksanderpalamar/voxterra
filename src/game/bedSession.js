import { Item } from '../inventory/items.js';
import { PlacementResult } from '../interaction/blockInteraction.js';
import { clearBedPartner, placeBed } from '../interaction/bedPlacement.js';
import { facingOfLook } from '../world/beds.js';

export class BedSession {
  constructor({ inventory, world }) {
    this.inventory = inventory;
    this.world = world;
    inventory.onBlockBroken((block, position) => clearBedPartner(world, block, position));
  }

  placeHeld(target, occupiedBox, lookDirection) {
    if (this.inventory.hotbar.selectedItem !== Item.BED || target === null) return false;
    if (this.inventory.count(Item.BED) === 0) return false;
    const result = placeBed(this.world, target, facingOfLook(lookDirection), occupiedBox);
    if (result === PlacementResult.PLACED) this.inventory.spend(Item.BED);
    return true;
  }
}
