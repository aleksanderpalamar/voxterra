import { MOVEMENT_SETTINGS, verticalVelocity } from '../player/movement.js';
import { ANIMALS } from './species.js';

export const Gait = Object.freeze({
  GRAZING: 'grazing',
  WALKING: 'walking',
});

const ARRIVAL_DISTANCE = 0.3;
const STUCK_SECONDS = 1.5;
const MIN_PAUSE = 1.5;
const PAUSE_SPREAD = 4;
const STAY_INTENT = Object.freeze({ jump: false });

function pick(min, max, random) {
  return min + 0.5 + random() * (max - min);
}

export class AnimalAgent {
  constructor({ id, species, range, spawn }) {
    this.id = id;
    this.species = species;
    this.range = range;
    this.body = ANIMALS[species].body;
    this.speed = ANIMALS[species].speed;
    this.position = { ...spawn };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.yaw = 0;
    this.grounded = false;
    this.gait = Gait.GRAZING;
    this.pause = 0;
    this.target = null;
    this.stuckFor = 0;
  }

  step(dt, collider, random) {
    if (this.gait === Gait.GRAZING) this.graze(dt, random);
    else this.walk(random);
    this.velocity.y = verticalVelocity(this.velocity.y, STAY_INTENT, this.grounded, dt, MOVEMENT_SETTINGS);
    const report = collider.move(this.position, this.velocity, dt, this.body);
    this.grounded = report.grounded;
    this.stuckFor = report.blockedHorizontally ? this.stuckFor + dt : 0;
    if (this.stuckFor > STUCK_SECONDS) this.rest(random);
  }

  graze(dt, random) {
    this.velocity.x = this.velocity.z = 0;
    this.pause -= dt;
    if (this.pause > 0) return;
    const { minX, minZ, maxX, maxZ } = this.range;
    this.target = { x: pick(minX, maxX, random), z: pick(minZ, maxZ, random) };
    this.gait = Gait.WALKING;
  }

  walk(random) {
    const dx = this.target.x - this.position.x;
    const dz = this.target.z - this.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < ARRIVAL_DISTANCE) {
      this.rest(random);
      return;
    }
    this.velocity.x = (dx / distance) * this.speed;
    this.velocity.z = (dz / distance) * this.speed;
    this.yaw = Math.atan2(-dx, -dz);
  }

  rest(random) {
    this.gait = Gait.GRAZING;
    this.pause = MIN_PAUSE + random() * PAUSE_SPREAD;
    this.target = null;
    this.stuckFor = 0;
    this.velocity.x = this.velocity.z = 0;
  }

  shove(push, collider) {
    if (push === null) return;
    collider.move(this.position, { x: push.x, y: 0, z: push.z }, 1, this.body);
  }
}
