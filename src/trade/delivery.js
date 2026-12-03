import { dragCapacity } from '../inventory/carrying.js';
import { Inventory } from '../inventory/inventory.js';
import { ITEMS, Item } from '../inventory/items.js';

export const Delivery = Object.freeze({
  DONE: 'done',
  NO_ROOM: 'no-room',
  TOO_HEAVY: 'too-heavy',
  ALREADY_EQUIPPED: 'already-equipped',
});

function isEquipment(item) {
  return item === Item.BAG;
}

export function deliveryRefusal(inventory, item, count, strength) {
  if (isEquipment(item) && inventory.hasBag) return Delivery.ALREADY_EQUIPPED;
  if (!isEquipment(item) && inventory.spaceFor(item) < count) return Delivery.NO_ROOM;
  if (inventory.weight() + ITEMS[item].weight * count > dragCapacity(strength)) return Delivery.TOO_HEAVY;
  return null;
}

export function deliver(inventory, item, count) {
  if (!isEquipment(item)) return inventory.add(item, count) === count ? Delivery.DONE : Delivery.NO_ROOM;
  if (inventory.hasBag) return Delivery.ALREADY_EQUIPPED;
  inventory.equipBag();
  return Delivery.DONE;
}

export function trialOf(inventory) {
  return Inventory.fromSnapshot(inventory.snapshot());
}

export function commit(inventory, trial) {
  inventory.hasBag = trial.hasBag;
  inventory.slots = trial.slots;
}
