import { physiqueOf } from '../character/physique.js';
import { MOVEMENT_SETTINGS, verticalVelocity } from '../player/movement.js';
import { Routine } from './schedule.js';
import { avoidanceDirection } from './avoidance.js';
import { isFallenIntoWell, isInWellHazard, safeExit } from './plazaSafety.js';
import { lyingPose } from './bedtime.js';

export const RESIDENT_WALK_SPEED = 2.2;
export const ARRIVAL_DISTANCE = 0.35;
export const STUCK_SECONDS = 2.5;
const PROGRESS_EPSILON = 0.05;
const AHEAD_DISTANCE = 0.6;
const JUMP_INTENT = Object.freeze({ jump: true });
const STAY_INTENT = Object.freeze({ jump: false });
const STRAIGHT_ROUTES = Object.freeze({ refine: (from, route) => route });

export const Engagement = Object.freeze({
  FREE: 'free',
  TALKING: 'talking',
});

export const Presence = Object.freeze({
  VISIBLE: 'visible',
  ASLEEP: 'asleep',
});

export class ResidentAgent {
  constructor(npc, plan, spawn, navigator = STRAIGHT_ROUTES) {
    this.npc = npc;
    this.navigator = navigator;
    this.detoured = false;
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
    this.bed = null;
    this.bedside = null;
    this.bedToLieIn = null;
  }

  get presence() {
    return this.activity === Routine.SLEEP && this.route.length === 0 ? Presence.ASLEEP : Presence.VISIBLE;
  }

  get walking() {
    return this.route.length > 0;
  }

  assign(activity, goal, route, bed = null) {
    this.activity = activity;
    this.goal = goal;
    this.route = route;
    this.bedToLieIn = bed;
    this.detoured = false;
    this.resetProgress();
  }

  lieIn(bed) {
    const pose = lyingPose(bed, this.body.height);
    this.bed = bed;
    this.bedside = this.goal;
    this.bedToLieIn = null;
    this.route = [];
    this.position = { ...pose.position };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.yaw = pose.yaw;
  }

  getUp(groundAt) {
    if (this.bed === null) return;
    this.bed = null;
    this.placeAt(this.bedside, groundAt);
  }

  detour() {
    if (this.detoured) return false;
    this.detoured = true;
    const route = this.navigator.refine(this.position, this.route);
    this.resetProgress();
    if (route.length === this.route.length && route[0] === this.route[0]) return false;
    this.route = route;
    return true;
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

  step(dt, collider, groundAt, neighbours = []) {
    if (this.bed !== null) return;
    if (this.bedToLieIn !== null && this.route.length === 0) {
      this.lieIn(this.bedToLieIn);
      return;
    }
    if (isFallenIntoWell(this.plan, this.position)) this.placeAt(safeExit(this.plan, this.position), groundAt);
    const waypoint = this.engagement === Engagement.TALKING ? undefined : this.route[0];
    if (waypoint !== undefined) this.steer(dt, waypoint, groundAt, neighbours);
    else this.velocity.x = this.velocity.z = 0;
    const intent = this.shouldJump(waypoint) ? JUMP_INTENT : STAY_INTENT;
    this.velocity.y = verticalVelocity(this.velocity.y, intent, this.grounded, dt, MOVEMENT_SETTINGS);
    const report = collider.move(this.position, this.velocity, dt, this.body);
    this.grounded = report.grounded;
    this.blocked = report.blockedHorizontally;
  }

  shouldJump(waypoint) {
    if (!this.blocked || !this.grounded || waypoint === undefined) return false;
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    if (speed === 0) return false;
    const aheadX = this.position.x + (this.velocity.x / speed) * AHEAD_DISTANCE;
    const aheadZ = this.position.z + (this.velocity.z / speed) * AHEAD_DISTANCE;
    return !isInWellHazard(this.plan, aheadX, aheadZ);
  }

  steer(dt, waypoint, groundAt, neighbours) {
    const dx = waypoint.x - this.position.x;
    const dz = waypoint.z - this.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < ARRIVAL_DISTANCE) {
      this.route.shift();
      this.detoured = false;
      this.resetProgress();
      return;
    }
    this.yaw = Math.atan2(-dx, -dz);
    const direct = { x: dx / distance, z: dz / distance };
    const heading = avoidanceDirection(this, direct, neighbours) ?? (this.stuckFor >= STUCK_SECONDS ? direct : null);
    if (heading === null) {
      this.velocity.x = this.velocity.z = 0;
      this.stuckFor += dt;
      return;
    }
    this.trackProgress(dt, distance, waypoint, groundAt);
    this.velocity.x = heading.x * RESIDENT_WALK_SPEED;
    this.velocity.z = heading.z * RESIDENT_WALK_SPEED;
  }

  trackProgress(dt, distance, waypoint, groundAt) {
    if (distance < this.bestDistance - PROGRESS_EPSILON) {
      this.bestDistance = distance;
      this.stuckFor = 0;
      return;
    }
    this.stuckFor += dt;
    if (this.stuckFor < STUCK_SECONDS) return;
    if (this.detour()) return;
    this.placeAt(waypoint, groundAt);
    this.route.shift();
    this.resetProgress();
  }

  shove(push, collider) {
    if (push.x === 0 && push.z === 0) return;
    if (isInWellHazard(this.plan, this.position.x + push.x, this.position.z + push.z) && !isInWellHazard(this.plan, this.position.x, this.position.z)) return;
    collider.move(this.position, { x: push.x, y: 0, z: push.z }, 1, this.body);
  }

  placeAt(point, groundAt) {
    const y = point.y ?? groundAt(point.x, point.z);
    if (y === null) return;
    this.position = { x: point.x, y, z: point.z };
    this.velocity = { x: 0, y: 0, z: 0 };
  }
}
