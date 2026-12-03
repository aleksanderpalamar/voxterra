import { physiqueOf } from '../character/physique.js';
import { MOVEMENT_SETTINGS, verticalVelocity } from '../player/movement.js';
import { Routine } from './schedule.js';

export const RESIDENT_WALK_SPEED = 2.2;
export const ARRIVAL_DISTANCE = 0.35;
export const STUCK_SECONDS = 2.5;
const PROGRESS_EPSILON = 0.05;
const JUMP_INTENT = Object.freeze({ jump: true });
const STAY_INTENT = Object.freeze({ jump: false });

export const Engagement = Object.freeze({
  FREE: 'free',
  TALKING: 'talking',
});

export const Presence = Object.freeze({
  VISIBLE: 'visible',
  ASLEEP: 'asleep',
});

export class ResidentAgent {
  constructor(npc, plan, spawn) {
    this.npc = npc;
    this.id = npc.id;
    this.plan = plan;
    this.settlementId = plan.settlementId;
    this.body = physiqueOf(npc.species, npc.size);
    this.position = { ...spawn };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.yaw = 0;
    this.grounded = false;
    this.blocked = false;
    this.activity = Routine.REST;
    this.goal = null;
    this.route = [];
    this.stuckFor = 0;
    this.bestDistance = Infinity;
    this.engagement = Engagement.FREE;
  }

  get presence() {
    return this.activity === Routine.SLEEP && this.route.length === 0 ? Presence.ASLEEP : Presence.VISIBLE;
  }

  get walking() {
    return this.route.length > 0;
  }

  assign(activity, goal, route) {
    this.activity = activity;
    this.goal = goal;
    this.route = route;
    this.resetProgress();
  }

  resetProgress() {
    this.stuckFor = 0;
    this.bestDistance = Infinity;
  }

  engage(position) {
    this.engagement = Engagement.TALKING;
    this.yaw = Math.atan2(-(position.x - this.position.x), -(position.z - this.position.z));
  }

  release() {
    this.engagement = Engagement.FREE;
    this.resetProgress();
  }

  step(dt, collider, groundAt) {
    const waypoint = this.engagement === Engagement.TALKING ? undefined : this.route[0];
    if (waypoint !== undefined) this.steer(dt, waypoint, groundAt);
    else this.velocity.x = this.velocity.z = 0;
    const intent = this.blocked && this.grounded && waypoint !== undefined ? JUMP_INTENT : STAY_INTENT;
    this.velocity.y = verticalVelocity(this.velocity.y, intent, this.grounded, dt, MOVEMENT_SETTINGS);
    const report = collider.move(this.position, this.velocity, dt, this.body);
    this.grounded = report.grounded;
    this.blocked = report.blockedHorizontally;
  }

  steer(dt, waypoint, groundAt) {
    const dx = waypoint.x - this.position.x;
    const dz = waypoint.z - this.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < ARRIVAL_DISTANCE) {
      this.route.shift();
      this.resetProgress();
      return;
    }
    this.trackProgress(dt, distance, waypoint, groundAt);
    this.yaw = Math.atan2(-dx, -dz);
    this.velocity.x = (dx / distance) * RESIDENT_WALK_SPEED;
    this.velocity.z = (dz / distance) * RESIDENT_WALK_SPEED;
  }

  trackProgress(dt, distance, waypoint, groundAt) {
    if (distance < this.bestDistance - PROGRESS_EPSILON) {
      this.bestDistance = distance;
      this.stuckFor = 0;
      return;
    }
    this.stuckFor += dt;
    if (this.stuckFor < STUCK_SECONDS) return;
    this.placeAt(waypoint, groundAt);
    this.route.shift();
    this.resetProgress();
  }

  shove(push, collider) {
    if (push.x === 0 && push.z === 0) return;
    collider.move(this.position, { x: push.x, y: 0, z: push.z }, 1, this.body);
  }

  placeAt(point, groundAt) {
    const y = point.y ?? groundAt(point.x, point.z);
    if (y === null) return;
    this.position = { x: point.x, y, z: point.z };
    this.velocity = { x: 0, y: 0, z: 0 };
  }
}
