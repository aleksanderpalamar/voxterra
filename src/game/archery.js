import { CombatReport } from '../combat/combatReport.js';
import { launchPath } from '../combat/launchPath.js';
import { ImpactKind } from '../combat/projectiles.js';
import { RollMode } from '../combat/rolls.js';
import { attackProfile } from '../combat/weaponAttack.js';
import { Item } from '../inventory/items.js';
import { feetToBlocks } from '../world/scale.js';

export const ARROW_FLIGHT = Object.freeze({ speed: 40, gravity: 8 });
export const PayloadKind = Object.freeze({ ARROW: 'arrow', SPELL: 'spell' });

const RECOVERY_DIE = 2;
const RECOVERED_FACE = 1;
const LANDING_OFFSET = 0.3;

function offset(position, normal, distance) {
  return { x: position.x + normal.x * distance, y: position.y + normal.y * distance, z: position.z + normal.z * distance };
}

export class Archery {
  constructor({ inventory, droppedItems, targets, projectiles, roll, onReport }) {
    this.inventory = inventory;
    this.droppedItems = droppedItems;
    this.targets = targets;
    this.projectiles = projectiles;
    this.roll = roll;
    this.onReport = onReport;
  }

  hasArrows() {
    return this.inventory.count(Item.ARROWS) > 0;
  }

  fire(weapon, attacker, viewer) {
    this.inventory.spend(Item.ARROWS);
    const { origin, direction } = launchPath({
      eye: viewer.eyePosition(),
      look: viewer.lookDirection(),
      muzzle: viewer.muzzle?.() ?? null,
      maxDistance: feetToBlocks(weapon.range.normalFeet),
      isSolidAt: this.targets.isSolidAt,
    });
    this.projectiles.launch({
      origin,
      direction,
      speed: ARROW_FLIGHT.speed,
      gravity: ARROW_FLIGHT.gravity,
      maxDistance: feetToBlocks(weapon.range.longFeet),
      payload: { kind: PayloadKind.ARROW, weapon, profile: attackProfile({ ...attacker, weapon }) },
    });
  }

  impact({ kind, projectile, block, normal }) {
    if (kind === ImpactKind.SPENT) return;
    const { weapon, profile } = projectile.payload;
    if (this.targets.isDummy(block)) {
      const mode = projectile.traveled > feetToBlocks(weapon.range.normalFeet) ? RollMode.DISADVANTAGE : RollMode.NORMAL;
      this.onReport({ kind: CombatReport.ATTACK, weapon, ...this.targets.attack(profile, block, mode) });
    }
    if (this.roll(RECOVERY_DIE) !== RECOVERED_FACE) return;
    this.droppedItems.drop(Item.ARROWS, 1, offset(projectile.position, normal, LANDING_OFFSET));
  }
}
