import { REFERENCE_BODY, bodyOf } from '../character/physique.js';
import { bodyBox } from '../physics/aabb.js';
import { Medium } from '../world/blockTypes.js';
import { lookDirection } from './orientation.js';
import { MOVEMENT_SETTINGS, horizontalVelocity, swimVerticalVelocity, verticalVelocity } from './movement.js';

export const PLAYER_DIMENSIONS = bodyOf({ height: 1, width: 1 });

const UNSTUCK_STEP = 0.05;
const UNSTUCK_LIMIT = REFERENCE_BODY.height * 2;

const PITCH_LIMIT = Math.PI / 2 - 0.001;
const MEDIUM_SAMPLE_HEIGHT = 0.4;

export class Player {
  constructor({ spawn, collider, mediumAt, dimensions = PLAYER_DIMENSIONS, settings = MOVEMENT_SETTINGS }) {
    this.position = { x: spawn.x, y: spawn.y, z: spawn.z };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.yaw = 0;
    this.pitch = 0;
    this.grounded = false;
    this.blockedHorizontally = false;
    this.collider = collider;
    this.mediumAt = mediumAt;
    this.dimensions = dimensions;
    this.settings = settings;
    this.speedMultiplier = 1;
  }

  setSettings(settings) {
    this.settings = settings;
  }

  setBody(dimensions) {
    this.dimensions = dimensions;
    for (let lift = 0; lift <= UNSTUCK_LIMIT && this.collider.collides(this.position, dimensions); lift += UNSTUCK_STEP) {
      this.position.y += UNSTUCK_STEP;
    }
  }

  setSpeedMultiplier(multiplier) {
    this.speedMultiplier = multiplier;
  }

  look(deltaYaw, deltaPitch) {
    this.setOrientation(this.yaw + deltaYaw, this.pitch + deltaPitch);
  }

  setOrientation(yaw, pitch) {
    this.yaw = yaw % (Math.PI * 2);
    this.pitch = Math.min(Math.max(pitch, -PITCH_LIMIT), PITCH_LIMIT);
  }

  snapshot() {
    const { x, y, z } = this.position;
    return { x, y, z, yaw: this.yaw, pitch: this.pitch };
  }

  currentMedium() {
    const { x, y, z } = this.position;
    return this.mediumAt(x, y + MEDIUM_SAMPLE_HEIGHT, z);
  }

  headMedium() {
    const { x, y, z } = this.eyePosition();
    return this.mediumAt(x, y, z);
  }

  teleport({ x, y, z }) {
    this.position = { x, y, z };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.grounded = false;
  }

  update(dt, intent) {
    const swimming = this.currentMedium() === Medium.WATER;
    const speed = this.settings.walkSpeed * this.speedMultiplier * (swimming ? this.settings.swimSpeedFactor : 1);
    const horizontal = horizontalVelocity(intent, this.yaw, speed);
    this.velocity.x = horizontal.x;
    this.velocity.z = horizontal.z;
    this.velocity.y = swimming
      ? swimVerticalVelocity(this.velocity.y, intent, this.blockedHorizontally, dt, this.settings)
      : verticalVelocity(this.velocity.y, intent, this.grounded, dt, this.settings);
    const report = this.collider.move(this.position, this.velocity, dt, this.dimensions);
    this.grounded = report.grounded;
    this.blockedHorizontally = report.blockedHorizontally;
  }

  shove(push) {
    if (push.x === 0 && push.z === 0) return;
    this.collider.move(this.position, { x: push.x, y: 0, z: push.z }, 1, this.dimensions);
  }

  eyePosition() {
    return {
      x: this.position.x,
      y: this.position.y + this.dimensions.eyeHeight,
      z: this.position.z,
    };
  }

  lookDirection() {
    return lookDirection(this.yaw, this.pitch);
  }

  bounds() {
    return bodyBox(this.position, this.dimensions);
  }
}
