import { Item } from '../inventory/items.js';
import { PlacementResult, placementPosition } from '../interaction/blockInteraction.js';
import { clearBedPartner, placeBed } from '../interaction/bedPlacement.js';
import { bedAnchor, facingOfLook } from '../world/beds.js';

export class BedSession {
  constructor({ inventory, world, ownership }) {
    this.inventory = inventory;
    this.world = world;
    this.ownership = ownership;
    inventory.onBlockBroken((block, position) => this.dismantle(block, position));
  }

  placeHeld(target, occupiedBox, lookDirection) {
    if (this.inventory.hotbar.selectedItem !== Item.BED || target === null) return false;
    if (this.inventory.count(Item.BED) === 0) return false;
    const result = placeBed(this.world, target, facingOfLook(lookDirection), occupiedBox);
    if (result !== PlacementResult.PLACED) return true;
    this.inventory.spend(Item.BED);
    this.ownership.claim(placementPosition(target));
    return true;
  }

  dismantle(block, position) {
    const anchor = bedAnchor(block, position);
    if (anchor === null) return;
    this.ownership.release(anchor);
    clearBedPartner(this.world, block, position);
  }
}
