import { AttackOutcome, RollMode, combineModes } from '../combat/rolls.js';
import { TrainingDummies } from '../combat/trainingDummy.js';
import { performAttack } from '../combat/weaponAttack.js';
import { raycastVoxels } from '../interaction/voxelRaycast.js';
import { BlockType, isSolidBlock } from '../world/blockTypes.js';

function cellsAround(center, reach) {
  const size = reach * 2 + 1;
  const [cx, cy, cz] = [center.x, center.y, center.z].map((value) => Math.floor(value) - reach);
  return Array.from({ length: size ** 3 }, (_, index) => ({
    x: cx + (index % size),
    y: cy + (Math.floor(index / size) % size),
    z: cz + Math.floor(index / (size * size)),
  }));
}

const NO_EFFECTS = Object.freeze({
  modeAgainst: () => RollMode.NORMAL,
  onWeaponHit: () => [],
});

export class DummyTargets {
  constructor({ world, roll, dummies = new TrainingDummies() }) {
    this.world = world;
    this.roll = roll;
    this.dummies = dummies;
    this.effects = NO_EFFECTS;
  }

  setEffects(effects) {
    this.effects = effects;
  }

  isSolidAt = (x, y, z) => isSolidBlock(this.world.getBlock(x, y, z));

  isDummy({ x, y, z }) {
    return this.world.getBlock(x, y, z) === BlockType.TRAINING_DUMMY;
  }

  status(position) {
    return this.dummies.status(position);
  }

  attack(profile, position, mode = RollMode.NORMAL) {
    const finalMode = combineModes(mode, this.effects.modeAgainst(position));
    const result = performAttack(profile, this.status(position).armorClass, this.roll, finalMode);
    const extras = result.outcome === AttackOutcome.MISS ? [] : this.effects.onWeaponHit(position, result);
    const bonus = extras.reduce((sum, extra) => sum + (extra.damage ?? 0), 0);
    return { result, extras, target: this.dummies.hit(position, result.damage + bonus) };
  }

  spellAttack(profile, position) {
    const result = performAttack(profile, this.status(position).armorClass, this.roll, this.effects.modeAgainst(position));
    return { result, extras: [], target: this.dummies.hit(position, result.damage) };
  }

  damage(position, amount) {
    return this.dummies.hit(position, amount);
  }

  aimed(eye, direction, maxBlocks) {
    const hit = raycastVoxels(eye, direction, maxBlocks, this.isSolidAt);
    return hit !== null && this.isDummy(hit.position) ? hit.position : null;
  }

  within(center, radius, inArea) {
    return cellsAround(center, Math.ceil(radius)).filter((position) => this.isDummy(position) && inArea(position));
  }

  release(position) {
    if (!this.isDummy(position)) this.dummies.forget(position);
  }

  update(dt) {
    this.dummies.update(dt);
  }
}
