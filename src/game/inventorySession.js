import { Ability } from '../character/abilities.js';
import { BACKGROUNDS } from '../character/backgrounds.js';
import { Hotbar } from '../hotbar/hotbar.js';
import { BreakResult, PlacementResult, breakBlock, evaluateBreak, placeBlock } from '../interaction/blockInteraction.js';
import { loadOf, loadSpeedFactor } from '../inventory/carrying.js';
import { CollectResult, collectFromBlock } from '../inventory/collect.js';
import { Inventory } from '../inventory/inventory.js';
import { InventoryNotice } from '../inventory/inventoryNotice.js';
import { ITEMS, Item } from '../inventory/items.js';
import { missingTool } from '../inventory/gatheringTools.js';
import { classWeaponOf } from '../inventory/classWeapons.js';
import { CURRENT_KIT, openingKit } from '../inventory/startingKit.js';
import { createStash, recoverStash } from '../inventory/stash.js';
import { AimKind, aimAt } from '../inventory/aim.js';
import { DropAmount, DroppedItems } from '../inventory/droppedItems.js';
import { isSolidBlock } from '../world/blockTypes.js';

const COLLECT_NOTICES = Object.freeze({
  [CollectResult.NO_SPACE]: InventoryNotice.NO_SPACE,
  [CollectResult.TOO_HEAVY]: InventoryNotice.TOO_HEAVY,
});

const TOOL_NOTICES = Object.freeze({
  [Item.AXE]: InventoryNotice.NEEDS_AXE,
  [Item.PICKAXE]: InventoryNotice.NEEDS_PICKAXE,
  [Item.SHOVEL]: InventoryNotice.NEEDS_SHOVEL,
});

const DROP_DISTANCE = 1.2;
const DROP_HEIGHT = 1.2;
const ITEM_AIM = Object.freeze({ lift: 0.22, radius: 0.35 });
const STASH_AIM = Object.freeze({ lift: 0.35, radius: 0.45 });

export class InventorySession {
  constructor({ world, onNotice = () => {} }) {
    this.world = world;
    this.onNotice = onNotice;
    this.listeners = [];
    this.aimListeners = [];
    this.breakListeners = [];
    this.aimed = null;
    this.inventory = new Inventory();
    this.kit = CURRENT_KIT;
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

  forgetMissingShortcuts() {
    this.hotbar.retain((item) => this.inventory.count(item) > 0);
  }

  heldItem() {
    const item = this.hotbar.selectedItem;
    if (item === null || this.inventory.count(item) === 0) return null;
    return item;
  }

  onBlockBroken(listener) {
    this.breakListeners.push(listener);
  }

  onAim(listener) {
    this.aimListeners.push(listener);
  }

  equipment() {
    return { held: this.heldItem(), carried: this.inventory.items() };
  }

  activate(character, saved) {
    this.strength = character.abilityScores[Ability.STRENGTH];
    const gold = BACKGROUNDS[character.background].startingGold;
    const { inventory, stashes, shortcuts, kit } = openingKit(saved, classWeaponOf(character), gold);
    this.kit = kit;
    this.inventory = inventory;
    this.stashes = stashes;
    this.hotbar.replace(shortcuts);
    this.notifyChange();
  }

  breakAt(position) {
    if (evaluateBreak(this.world, position) !== BreakResult.BROKEN) return;
    const block = this.world.getBlock(position.x, position.y, position.z);
    const tool = missingTool(block, this.heldItem());
    if (tool !== null) {
      this.onNotice(TOOL_NOTICES[tool]);
      return;
    }
    const result = collectFromBlock(this.inventory, block, this.strength);
    const notice = COLLECT_NOTICES[result];
    if (notice) {
      this.onNotice(notice);
      return;
    }
    breakBlock(this.world, position);
    this.breakListeners.forEach((listener) => listener(block, position));
    this.notifyChange();
  }

  placeAt(hit, occupiedBox) {
    const item = this.hotbar.selectedItem;
    if (item === null || this.inventory.count(item) === 0) {
      this.onNotice(InventoryNotice.NO_ITEM);
      return;
    }
    const { block } = ITEMS[item];
    if (block === null) {
      this.onNotice(InventoryNotice.NOT_PLACEABLE);
      return;
    }
    if (placeBlock(this.world, hit, block, occupiedBox) !== PlacementResult.PLACED) return;
    this.spend(item);
  }

  count(item) {
    return this.inventory.count(item);
  }

  transact(exchange) {
    const result = exchange({ inventory: this.inventory, strength: this.strength });
    this.forgetMissingShortcuts();
    this.notifyChange();
    return result;
  }

  spend(item) {
    this.inventory.remove(item, 1);
    this.forgetMissingShortcuts();
    this.notifyChange();
  }

  dropAll(position) {
    const stash = createStash(position, this.inventory.takeAll());
    this.forgetMissingShortcuts();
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
    this.forgetMissingShortcuts();
    this.notifyChange();
  }

  update(dt) {
    this.droppedItems.update(dt, (x, y, z) => isSolidBlock(this.world.getBlock(x, y, z)));
  }

  aimTargets() {
    const around = ({ x, y, z }, { lift, radius }) => ({ center: { x, y: y + lift, z }, radius });
    return [
      ...this.droppedItems.list.map((entry) => ({ ...around(entry.position, ITEM_AIM), value: { kind: AimKind.ITEM, entry } })),
      ...this.stashes.map((entry) => ({ ...around(entry.position, STASH_AIM), value: { kind: AimKind.STASH, entry } })),
    ];
  }

  aim(eye, direction, maxDistance) {
    this.setAimed(aimAt(this.aimTargets(), eye, direction, maxDistance)?.value ?? null);
  }

  clearAim() {
    this.setAimed(null);
  }

  setAimed(aimed) {
    if ((aimed?.entry ?? null) === (this.aimed?.entry ?? null)) return;
    this.aimed = aimed;
    this.aimListeners.forEach((listener) => listener(aimed));
  }

  pickUpAimed() {
    if (this.aimed === null) return;
    const { kind, entry } = this.aimed;
    if (kind === AimKind.STASH) this.recoverStash(entry);
    if (kind === AimKind.ITEM) this.takeItem(entry);
    this.clearAim();
    this.notifyChange();
  }

  takeItem(entry) {
    if (this.droppedItems.take(entry, this.inventory, this.strength) > 0) return;
    this.onNotice(this.inventory.spaceFor(entry.item) === 0 ? InventoryNotice.NO_SPACE : InventoryNotice.TOO_HEAVY);
  }

  recoverStash(stash) {
    const remaining = recoverStash(this.inventory, stash, this.strength);
    this.stashes = this.stashes.filter((entry) => entry !== stash);
    if (remaining !== null) this.stashes.push(remaining);
    this.onNotice(InventoryNotice.ITEMS_RECOVERED);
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
      kit: this.kit,
      inventory: this.inventory.snapshot(),
      hotbar: this.hotbar.snapshot(),
      stashes: this.stashes.map((stash) => ({ ...stash, stacks: stash.stacks.map((stack) => ({ ...stack })) })),
    };
  }
}
