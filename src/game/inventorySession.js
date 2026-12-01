import { Ability } from '../character/abilities.js';
import { Hotbar } from '../hotbar/hotbar.js';
import { BreakResult, PlacementResult, breakBlock, evaluateBreak, placeBlock } from '../interaction/blockInteraction.js';
import { loadOf, loadSpeedFactor } from '../inventory/carrying.js';
import { CollectResult, collectFromBlock } from '../inventory/collect.js';
import { Inventory } from '../inventory/inventory.js';
import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { ITEMS } from '../inventory/items.js';
import { STARTING_SHORTCUTS, createStartingInventory } from '../inventory/startingKit.js';
import { createStash, isNearStash, recoverStash } from '../inventory/stash.js';
import { DropAmount, DroppedItems } from '../inventory/droppedItems.js';
import { isSolidBlock } from '../world/blockTypes.js';


const COLLECT_NOTICES = Object.freeze({
  [CollectResult.NO_SPACE]: InventoryNotice.NO_SPACE,
  [CollectResult.TOO_HEAVY]: InventoryNotice.TOO_HEAVY,
});

const DROP_DISTANCE = 1.2;
const DROP_HEIGHT = 1.2;

export class InventorySession {
  constructor({ world, onNotice = () => {} }) {
    this.world = world;
    this.onNotice = onNotice;
    this.listeners = [];
    this.inventory = new Inventory();
    this.hotbar = new Hotbar();
    this.hotbar.onChange(() => this.notifyChange());
    this.strength = 0;
    this.stashes = [];
    this.droppedItems = new DroppedItems();
  }

  onChange(listener) {
    this.listeners.push(listener);
  }

  notifyChange() {
    this.listeners.forEach((listener) => listener());
  }

  activate(character, saved) {
    this.strength = character.abilityScores[Ability.STRENGTH];
    this.inventory = saved === null ? createStartingInventory() : Inventory.fromSnapshot(saved.inventory);
    this.stashes = saved === null ? [] : saved.stashes.map((stash) => ({ ...stash }));
    this.hotbar.replace(saved === null ? STARTING_SHORTCUTS : saved.hotbar);
    this.notifyChange();
  }

  breakAt(position) {
    if (evaluateBreak(this.world, position) !== BreakResult.BROKEN) return;
    const block = this.world.getBlock(position.x, position.y, position.z);
    const result = collectFromBlock(this.inventory, block, this.strength);
    const notice = COLLECT_NOTICES[result];
    if (notice) {
      this.onNotice(notice);
      return;
    }
    breakBlock(this.world, position);
    this.notifyChange();
  }

  placeAt(hit, occupiedBox) {
    const item = this.hotbar.selectedItem;
    const block = item === null ? null : ITEMS[item].block;
    if (block === null || this.inventory.count(item) === 0) {
      this.onNotice(InventoryNotice.NO_ITEM);
      return;
    }
    if (placeBlock(this.world, hit, block, occupiedBox) !== PlacementResult.PLACED) return;
    this.inventory.remove(item, 1);
    this.notifyChange();
  }

  dropAll(position) {
    const stash = createStash(position, this.inventory.takeAll());
    if (stash === null) return;
    this.stashes.push(stash);
    this.onNotice(InventoryNotice.ITEMS_DROPPED);
    this.notifyChange();
  }

  dropFromSlot(index, amount, viewer) {
    const taken = this.inventory.takeFromSlot(index, amount === DropAmount.ONE ? 1 : Infinity);
    if (taken === null) return;
    const direction = viewer.lookDirection();
    const length = Math.hypot(direction.x, direction.z) || 1;
    const { x, y, z } = viewer.position;
    this.droppedItems.drop(taken.item, taken.count, {
      x: x + (direction.x / length) * DROP_DISTANCE,
      y: y + DROP_HEIGHT,
      z: z + (direction.z / length) * DROP_DISTANCE,
    });
    this.notifyChange();
  }

  update(position, dt = 0) {
    this.droppedItems.update(dt, (x, y, z) => isSolidBlock(this.world.getBlock(x, y, z)));
    if (this.droppedItems.collect(position, this.inventory, this.strength) > 0) this.notifyChange();
    this.recoverStashes(position);
  }

  recoverStashes(position) {
    const near = this.stashes.filter((stash) => isNearStash(stash, position));
    if (near.length === 0) return;
    const remaining = near.map((stash) => recoverStash(this.inventory, stash, this.strength)).filter((stash) => stash !== null);
    this.stashes = [...this.stashes.filter((stash) => !near.includes(stash)), ...remaining];
    this.onNotice(InventoryNotice.ITEMS_RECOVERED);
    this.notifyChange();
  }

  nearestStash(position) {
    return this.stashes.reduce((nearest, stash) => {
      const { x, y, z } = stash.position;
      const distance = Math.hypot(position.x - x, position.y - y, position.z - z);
      return nearest === null || distance < nearest.distance ? { distance, position: stash.position } : nearest;
    }, null);
  }

  speedFactor(speedFeet) {
    return loadSpeedFactor(loadOf(this.inventory.weight(), this.strength), speedFeet);
  }

  snapshot() {
    return {
      inventory: this.inventory.snapshot(),
      hotbar: this.hotbar.snapshot(),
      stashes: this.stashes.map((stash) => ({ ...stash, stacks: stash.stacks.map((stack) => ({ ...stack })) })),
    };
  }
}
