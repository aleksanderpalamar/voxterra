import { carryableCount } from './collect.js';

export const DropAmount = Object.freeze({
  ALL: 'all',
  ONE: 'one',
});

export const DROP_SETTINGS = Object.freeze({
  lifetime: 300,
  pickupDelay: 2,
  pickupRadius: 1.5,
  gravity: 20,
  hover: 0.25,
  lowestY: -64,
});

const CONTACT_EPSILON = 1e-6;

export class DroppedItems {
  constructor(settings = DROP_SETTINGS) {
    this.settings = settings;
    this.list = [];
    this.nextId = 1;
  }

  drop(item, count, position) {
    const { x, y, z } = position;
    this.list.push({ id: this.nextId, item, count, position: { x, y, z }, velocityY: 0, age: 0 });
    this.nextId += 1;
  }

  update(dt, isSolidAt) {
    this.list.forEach((entry) => {
      entry.age += dt;
      this.fall(entry, dt, isSolidAt);
    });
    this.list = this.list.filter(({ age, position }) => age < this.settings.lifetime && position.y > this.settings.lowestY);
  }

  fall(entry, dt, isSolidAt) {
    const { hover, gravity } = this.settings;
    const x = Math.floor(entry.position.x);
    const z = Math.floor(entry.position.z);
    const restingOn = Math.floor(entry.position.y - hover - CONTACT_EPSILON);
    if (isSolidAt(x, restingOn, z)) {
      entry.position.y = restingOn + 1 + hover;
      entry.velocityY = 0;
      return;
    }
    entry.velocityY -= gravity * dt;
    const nextY = entry.position.y + entry.velocityY * dt;
    const landing = Math.floor(nextY - hover);
    if (isSolidAt(x, landing, z)) {
      entry.position.y = landing + 1 + hover;
      entry.velocityY = 0;
      return;
    }
    entry.position.y = nextY;
  }

  isCollectable(entry, position) {
    const { x, y, z } = entry.position;
    const distance = Math.hypot(position.x - x, position.y - y, position.z - z);
    return entry.age >= this.settings.pickupDelay && distance <= this.settings.pickupRadius;
  }

  collect(position, inventory, strength) {
    let collected = 0;
    this.list.filter((entry) => this.isCollectable(entry, position)).forEach((entry) => {
      const taken = inventory.add(entry.item, carryableCount(inventory, entry.item, entry.count, strength));
      entry.count -= taken;
      collected += taken;
    });
    this.list = this.list.filter(({ count }) => count > 0);
    return collected;
  }
}
