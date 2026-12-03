import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { RestKind } from '../survival/rest.js';
import { BedAccess, wakeElapsed } from '../survival/sleep.js';
import { isBedBlock } from '../world/beds.js';

export class SleepSession {
  constructor({ characterSession, clock, world, accessAt, onNotice, onWake }) {
    Object.assign(this, { characterSession, clock, world, accessAt, onNotice, onWake });
    this.asleep = false;
    characterSession.onRested((kind) => this.rested(kind));
  }

  tryBed(target) {
    if (target === null) return false;
    const { x, y, z } = target.position;
    if (!isBedBlock(this.world.getBlock(x, y, z))) return false;
    if (this.asleep) return true;
    if (this.accessAt(target.position) === BedAccess.RESIDENT) {
      this.onNotice(InventoryNotice.BED_OWNED);
      return true;
    }
    if (this.characterSession.startRest(RestKind.LONG)) this.asleep = true;
    return true;
  }

  update() {
    if (this.asleep && !this.characterSession.isResting()) this.asleep = false;
  }

  rested(kind) {
    if (!this.asleep || kind !== RestKind.LONG) return;
    this.asleep = false;
    this.clock.skipTo(wakeElapsed(this.clock.elapsed));
    this.onWake(this.clock.hour);
  }
}
