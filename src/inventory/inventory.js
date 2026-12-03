import { ITEMS, Item } from './items.js';

export const BASE_SLOTS = 5;
export const BAG_SLOTS = 5;

function emptySlots(count) {
  return Array.from({ length: count }, () => null);
}

export class Inventory {
  constructor({ hasBag = false, slots = null } = {}) {
    this.hasBag = hasBag;
    this.fixedCapacity = slots;
    this.slots = emptySlots(this.capacity);
  }

  static fromSnapshot({ hasBag, slots }) {
    const inventory = new Inventory({ hasBag });
    slots.slice(0, inventory.capacity).forEach((slot, index) => {
      inventory.slots[index] = slot === null ? null : { ...slot };
    });
    return inventory;
  }

  get capacity() {
    if (this.fixedCapacity !== null) return this.fixedCapacity;
    return BASE_SLOTS + (this.hasBag ? BAG_SLOTS : 0);
  }

  count(item) {
    return this.slots.reduce((total, slot) => total + (slot?.item === item ? slot.count : 0), 0);
  }

  items() {
    return [...new Set(this.slots.filter((slot) => slot !== null).map((slot) => slot.item))];
  }

  weight() {
    const items = this.slots.reduce((total, slot) => total + (slot === null ? 0 : ITEMS[slot.item].weight * slot.count), 0);
    return items + (this.hasBag ? ITEMS[Item.BAG].weight : 0);
  }

  spaceFor(item) {
    const { maxStack } = ITEMS[item];
    return this.slots.reduce((space, slot) => {
      if (slot === null) return space + maxStack;
      return slot.item === item ? space + maxStack - slot.count : space;
    }, 0);
  }

  add(item, count = 1) {
    let remaining = Math.min(count, this.spaceFor(item));
    const added = remaining;
    const { maxStack } = ITEMS[item];
    for (const slot of this.slots) {
      if (remaining === 0) break;
      if (slot?.item !== item) continue;
      const moved = Math.min(remaining, maxStack - slot.count);
      slot.count += moved;
      remaining -= moved;
    }
    for (let index = 0; index < this.slots.length && remaining > 0; index += 1) {
      if (this.slots[index] !== null) continue;
      const moved = Math.min(remaining, maxStack);
      this.slots[index] = { item, count: moved };
      remaining -= moved;
    }
    return added;
  }

  remove(item, count = 1) {
    let remaining = count;
    for (let index = this.slots.length - 1; index >= 0 && remaining > 0; index -= 1) {
      const slot = this.slots[index];
      if (slot?.item !== item) continue;
      const moved = Math.min(remaining, slot.count);
      slot.count -= moved;
      remaining -= moved;
      if (slot.count === 0) this.slots[index] = null;
    }
    return count - remaining;
  }

  replace(item, replacement) {
    const replaced = this.slots.filter((slot) => slot?.item === item).length;
    this.slots = this.slots.map((slot) => (slot?.item === item ? { item: replacement, count: slot.count } : slot));
    return replaced;
  }

  takeFromSlot(index, count) {
    const slot = this.slots[index] ?? null;
    if (slot === null) return null;
    const taken = Math.min(count, slot.count);
    slot.count -= taken;
    if (slot.count === 0) this.slots[index] = null;
    return { item: slot.item, count: taken };
  }

  takeAll() {
    const taken = { hasBag: this.hasBag, stacks: this.slots.filter((slot) => slot !== null).map((slot) => ({ ...slot })) };
    this.hasBag = false;
    this.slots = emptySlots(this.capacity);
    return taken;
  }

  equipBag() {
    if (this.hasBag) return;
    this.hasBag = true;
    this.slots = [...this.slots, ...emptySlots(BAG_SLOTS)];
  }

  snapshot() {
    return { hasBag: this.hasBag, slots: this.slots.map((slot) => (slot === null ? null : { ...slot })) };
  }
}
