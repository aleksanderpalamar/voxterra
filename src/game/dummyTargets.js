import { TrainingDummies } from '../combat/trainingDummy.js';
import { performAttack } from '../combat/weaponAttack.js';
import { BlockType } from '../world/blockTypes.js';

export class DummyTargets {
  constructor({ world, roll, dummies = new TrainingDummies() }) {
    this.world = world;
    this.roll = roll;
    this.dummies = dummies;
  }

  isDummy({ x, y, z }) {
    return this.world.getBlock(x, y, z) === BlockType.TRAINING_DUMMY;
  }

  status(position) {
    return this.dummies.status(position);
  }

  attack(profile, position, mode) {
    const result = performAttack(profile, this.status(position).armorClass, this.roll, mode);
    return { result, target: this.dummies.hit(position, result.damage) };
  }

  damage(position, amount) {
    return this.dummies.hit(position, amount);
  }

  release(position) {
    if (!this.isDummy(position)) this.dummies.forget(position);
  }

  update(dt) {
    this.dummies.update(dt);
  }
}
