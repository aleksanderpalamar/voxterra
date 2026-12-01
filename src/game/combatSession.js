import { Gear, SUBCLASS_GEAR } from '../appearance/classOutfits.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { ActionClock } from '../combat/actionClock.js';
import { CombatReport } from '../combat/combatReport.js';
import { withinReach } from '../combat/reach.js';
import { DummyState, TrainingDummies } from '../combat/trainingDummy.js';
import { Hands, attackProfile, performAttack } from '../combat/weaponAttack.js';
import { WeaponKind, weaponOfItem } from '../combat/weapons.js';
import { blockBox } from '../physics/aabb.js';
import { BlockType } from '../world/blockTypes.js';

export const StrikeResult = Object.freeze({
  NONE: 'none',
  HANDLED: 'handled',
});

function handsFor(character) {
  return (SUBCLASS_GEAR[character.subclass] ?? []).includes(Gear.SHIELD) ? Hands.ONE : Hands.TWO;
}

export class CombatSession {
  constructor({ world, inventory, roll, onReport = () => {}, dummies = new TrainingDummies(), clock = new ActionClock() }) {
    this.world = world;
    this.inventory = inventory;
    this.roll = roll;
    this.onReport = onReport;
    this.dummies = dummies;
    this.clock = clock;
    this.attacker = null;
  }

  arm(character) {
    if (character === null) return;
    this.attacker = { stats: deriveStats(character), training: CLASSES[character.characterClass].weaponTraining, hands: handsFor(character) };
  }

  isDummy({ x, y, z }) {
    return this.world.getBlock(x, y, z) === BlockType.TRAINING_DUMMY;
  }

  strike(target, body) {
    const weapon = weaponOfItem(this.inventory.heldItem());
    if (weapon === null || this.attacker === null || !this.isDummy(target.position)) return StrikeResult.NONE;
    this.resolveStrike(weapon, target.position, body);
    return StrikeResult.HANDLED;
  }

  resolveStrike(weapon, position, body) {
    if (weapon.kind !== WeaponKind.MELEE) {
      this.onReport({ kind: CombatReport.RANGED_WEAPON, weapon });
      return;
    }
    if (!withinReach(body, blockBox(position.x, position.y, position.z), weapon.reachFeet)) {
      this.onReport({ kind: CombatReport.OUT_OF_REACH, weapon });
      return;
    }
    if (this.dummies.status(position).state === DummyState.DOWNED) {
      this.onReport({ kind: CombatReport.DUMMY_DOWN });
      return;
    }
    if (!this.clock.spend()) return;
    this.attack(weapon, position);
  }

  attack(weapon, position) {
    const profile = attackProfile({ ...this.attacker, weapon });
    const result = performAttack(profile, this.dummies.status(position).armorClass, this.roll);
    const target = this.dummies.hit(position, result.damage);
    this.onReport({ kind: CombatReport.ATTACK, weapon, result, target });
  }

  release(position) {
    if (!this.isDummy(position)) this.dummies.forget(position);
  }

  update(dt) {
    this.clock.update(dt);
    this.dummies.update(dt);
  }
}
