import { SwingStyle } from '../animation/actionSwing.js';
import { Gear, SUBCLASS_GEAR } from '../appearance/classOutfits.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { ActionClock } from '../combat/actionClock.js';
import { CombatReport } from '../combat/combatReport.js';
import { Projectiles } from '../combat/projectiles.js';
import { withinReach } from '../combat/reach.js';
import { DummyState } from '../combat/trainingDummy.js';
import { Hands, attackProfile } from '../combat/weaponAttack.js';
import { WeaponKind, weaponOfItem } from '../combat/weapons.js';
import { blockBox } from '../physics/aabb.js';
import { isSolidBlock } from '../world/blockTypes.js';
import { isSpellcastingFocus } from '../magic/spellcasting.js';
import { Archery, PayloadKind } from './archery.js';
import { CastingSession } from './castingSession.js';
import { BreathSession } from './breathSession.js';
import { Spell } from '../magic/spells.js';
import { DummyTargets } from './dummyTargets.js';

export const ActionResult = Object.freeze({
  NONE: 'none',
  HANDLED: 'handled',
});

function handsFor(character) {
  return (SUBCLASS_GEAR[character.subclass] ?? []).includes(Gear.SHIELD) ? Hands.ONE : Hands.TWO;
}

export class CombatSession {
  constructor({ world, inventory, roll, onReport = () => {}, onSpellStatus = () => {}, onSwing = () => {}, onVisual = () => {}, onAbilityStatus = () => {}, heal = () => 0, isHurt = () => true, clock = new ActionClock() }) {
    this.onSwing = onSwing;
    this.world = world;
    this.inventory = inventory;
    this.onReport = onReport;
    this.clock = clock;
    this.attacker = null;
    this.character = null;
    this.targets = new DummyTargets({ world, roll });
    this.projectiles = new Projectiles();
    this.archery = new Archery({ inventory, droppedItems: inventory.droppedItems, targets: this.targets, projectiles: this.projectiles, roll, onReport });
    this.bonusClock = new ActionClock();
    const clocks = { action: clock, bonus: this.bonusClock };
    this.casting = new CastingSession({ targets: this.targets, projectiles: this.projectiles, roll, clocks, heal, isHurt, onReport, onStatus: onSpellStatus, onCast: () => onSwing(SwingStyle.CAST), onVisual });
    this.breath = new BreathSession({
      targets: this.targets, roll, clock, onReport, onVisual, onStatus: onAbilityStatus,
      isRestrained: (position) => this.casting.concentration.holds(Spell.ENSNARING_STRIKE, position),
    });
    this.impactHandlers = { [PayloadKind.ARROW]: this.archery, [PayloadKind.SPELL]: this.casting };
  }

  arm(character) {
    if (character === null || character === this.character) return;
    this.character = character;
    const stats = deriveStats(character);
    this.attacker = { stats, training: CLASSES[character.characterClass].weaponTraining, hands: handsFor(character), luck: stats.luck };
    this.casting.prepare(character, stats);
    this.breath.arm(character, stats);
  }

  heldWeapon() {
    return this.attacker === null ? null : weaponOfItem(this.inventory.heldItem());
  }

  useHeld(viewer, target) {
    if (this.attacker === null) return ActionResult.NONE;
    if (this.inventory.heldItem() === null) return this.castBareHanded(viewer);
    const weapon = this.heldWeapon();
    if (weapon === null) return ActionResult.NONE;
    if (isSpellcastingFocus(this.inventory.heldItem())) this.cast(viewer);
    else if (weapon.kind === WeaponKind.RANGED) this.useRanged(weapon, viewer);
    else this.strike(weapon, target, viewer.bounds());
    return ActionResult.HANDLED;
  }

  useRanged(weapon, viewer) {
    if (this.casting.shootsWithWeapon && this.casting.active !== null) {
      this.cast(viewer);
      return;
    }
    this.shoot(weapon, viewer);
  }

  strike(weapon, target, body) {
    if (target === null || !this.targets.isDummy(target.position)) {
      if (this.clock.ready) this.onSwing(SwingStyle.SLASH);
      return;
    }
    const { position } = target;
    if (!withinReach(body, blockBox(position.x, position.y, position.z), weapon.reachFeet)) {
      this.onReport({ kind: CombatReport.OUT_OF_REACH, weapon });
      return;
    }
    if (this.targets.status(position).state === DummyState.DOWNED) {
      this.onReport({ kind: CombatReport.DUMMY_DOWN });
      return;
    }
    if (!this.clock.spend()) return;
    this.onSwing(SwingStyle.SLASH);
    const profile = attackProfile({ ...this.attacker, weapon });
    this.onReport({ kind: CombatReport.ATTACK, weapon, ...this.targets.attack(profile, position) });
  }

  shoot(weapon, viewer) {
    if (!this.archery.hasArrows()) {
      this.onReport({ kind: CombatReport.NO_AMMO, weapon });
      return;
    }
    if (!this.clock.spend()) return;
    this.onSwing(SwingStyle.DRAW);
    this.archery.fire(weapon, this.attacker, viewer);
  }

  cast(viewer) {
    this.casting.cast(viewer, viewer.bounds());
  }

  nextSpell() {
    this.casting.cycle();
  }

  casterDamaged(amount) {
    this.casting.casterDamaged(amount);
  }

  castBareHanded(viewer) {
    if (this.casting.active === null) return ActionResult.NONE;
    this.cast(viewer);
    return ActionResult.HANDLED;
  }

  breathe(viewer, shape) {
    return this.breath.breathe(viewer, shape);
  }

  rested(kind) {
    this.casting.rested(kind);
    this.breath.rested(kind);
  }

  release(position) {
    this.targets.release(position);
  }

  update(dt) {
    this.clock.update(dt);
    this.bonusClock.update(dt);
    this.casting.update(dt);
    this.targets.update(dt);
    const isSolidAt = (x, y, z) => isSolidBlock(this.world.getBlock(x, y, z));
    this.projectiles.update(dt, isSolidAt, (impact) => this.impactHandlers[impact.projectile.payload.kind].impact(impact));
  }
}
