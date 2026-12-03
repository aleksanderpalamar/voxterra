import { pickResident } from '../npc/residentPicker.js';
import { crowdPushes } from '../npc/crowding.js';
import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { TendOutcome } from '../animals/produceLedger.js';
import { speciesOfItem } from '../animals/species.js';

const TEND_NOTICES = Object.freeze({
  [TendOutcome.RESTING]: InventoryNotice.ANIMAL_RESTING,
  [TendOutcome.NO_SPACE]: InventoryNotice.NO_SPACE,
});

function presenceOf(player) {
  return { position: player.position, body: player.dimensions };
}

export class AnimalsSession {
  constructor({ simulation, view, ledger, owned, inventory, clock, onNotice }) {
    Object.assign(this, { simulation, view, ledger, owned, inventory, clock, onNotice });
    this.focused = null;
    simulation.onAgentAdded((agent) => view.add(agent));
    simulation.onAgentRemoved((agent) => view.remove(agent));
  }

  update(dt, { inWorld, playing, player, blockTarget }) {
    if (inWorld) this.advance(dt, player);
    this.view.update(dt, this.simulation.active);
    this.focused = playing ? pickResident(this.simulation.active, player.eyePosition(), player.lookDirection(), blockTarget?.distance ?? Infinity) : null;
  }

  advance(dt, player) {
    const [push] = crowdPushes([presenceOf(player)], this.simulation.active);
    player.shove(push);
    this.simulation.update(dt, player.position, [presenceOf(player)]);
  }

  tendLookedAt() {
    const animal = this.focused;
    if (animal === null) return false;
    const now = this.clock.totalHours;
    const outcome = this.inventory.transact(({ inventory, strength }) => this.ledger.tend(animal, inventory, strength, now));
    const notice = TEND_NOTICES[outcome];
    if (notice !== undefined) this.onNotice(notice);
    return true;
  }

  releaseHeld(target) {
    const item = this.inventory.hotbar.selectedItem;
    const species = item === null ? null : speciesOfItem(item);
    if (species === null || target === null) return false;
    const { position, normal } = target;
    const animal = this.owned.adopt(species, { x: position.x + normal.x + 0.5, y: position.y + normal.y, z: position.z + normal.z + 0.5 });
    this.inventory.spend(item);
    this.simulation.spawn(animal);
    this.onNotice(InventoryNotice.ANIMAL_RELEASED);
    return true;
  }
}
