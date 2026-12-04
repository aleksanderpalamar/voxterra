import { physiqueOf } from '../character/physique.js';
import { MOVEMENT_SETTINGS, verticalVelocity } from '../player/movement.js';
import { Routine } from './schedule.js';
import { isFallenIntoWell, isInWellHazard, safeExit } from './plazaSafety.js';
import { lyingPose } from './bedtime.js';
import { Wayfinder } from './navigation/wayfinder.js';
import { GiveWay } from './giveWay.js';
import { standBy, steer } from './residentSteering.js';
import { passedWaypoints } from './routeProgress.js';

export { RETRY_SECONDS } from './navigation/wayfinder.js';
export { ARRIVAL_DISTANCE, RESIDENT_WALK_SPEED, STUCK_SECONDS } from './residentSteering.js';
import { gazeTarget } from './gaze.js';

const AHEAD_DISTANCE = 0.6;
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
  constructor(npc, plan, spawn, navigator = undefined) {
    this.npc = npc;
    this.wayfinder = new Wayfinder(navigator);
    this.giveWay = new GiveWay();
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
    this.intent = null;
    this.route = [];
    this.stuckFor = 0;
    this.bestDistance = Infinity;
    this.engagement = Engagement.FREE;
    this.bed = null;
    this.bedside = null;
    this.bedToLieIn = null;
  }

  get presence() {
    return this.activity === Routine.SLEEP && this.route.length === 0 && !this.waiting ? Presence.ASLEEP : Presence.VISIBLE;
  }

  get waiting() {
    return this.wayfinder.waiting;
  }

  get walking() {
    return this.route.length > 0;
  }

  assign(activity, goal, route, bed = null, intent = goal) {
    this.activity = activity;
    this.goal = goal;
    this.intent = intent;
    this.route = route;
    this.bedToLieIn = bed;
    this.wayfinder.reset();
    this.resetProgress();
  }

  waitToRetry(route) {
    this.route = [];
    this.wayfinder.wait(route);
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

  resetProgress() {
    this.stuckFor = 0;
    this.bestDistance = Infinity;
  }

  engage(position) {
    this.engagement = Engagement.TALKING;
    this.face(position);
  }

  release() {
    this.engagement = Engagement.FREE;
    this.resetProgress();
  }

  step(dt, collider, groundAt, neighbours = []) {
    if (this.bed !== null) return;
    this.resume(dt);
    if (this.bedToLieIn !== null && this.route.length === 0 && !this.waiting) {
      this.lieIn(this.bedToLieIn);
      return;
    }
    if (isFallenIntoWell(this.plan, this.position)) this.placeAt(safeExit(this.plan, this.position), groundAt);
    this.route.splice(0, passedWaypoints(this.route, this.position));
    const waypoint = this.engagement === Engagement.TALKING ? undefined : this.route[0];
    if (waypoint !== undefined) steer(this, dt, waypoint, groundAt, neighbours);
    else this.idle(dt, neighbours);
    const intent = this.shouldJump(waypoint) ? JUMP_INTENT : STAY_INTENT;
    this.velocity.y = verticalVelocity(this.velocity.y, intent, this.grounded, dt, MOVEMENT_SETTINGS);
    const report = collider.move(this.position, this.velocity, dt, this.body);
    this.grounded = report.grounded;
    this.blocked = report.blockedHorizontally;
  }

  resume(dt) {
    const route = this.wayfinder.retry(dt, this.position);
    if (route === null) return;
    this.route = route;
    this.resetProgress();
  }

  idle(dt, neighbours) {
    standBy(this, dt);
    if (this.engagement === Engagement.TALKING || this.giveWay.remaining > 0) return;
    const target = gazeTarget(this, neighbours);
    if (target !== null) this.face(target);
  }

  face(position) {
    this.yaw = Math.atan2(-(position.x - this.position.x), -(position.z - this.position.z));
  }

  shouldJump(waypoint) {
    if (!this.blocked || !this.grounded || waypoint === undefined) return false;
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    if (speed === 0) return false;
    const aheadX = this.position.x + (this.velocity.x / speed) * AHEAD_DISTANCE;
    const aheadZ = this.position.z + (this.velocity.z / speed) * AHEAD_DISTANCE;
    return !isInWellHazard(this.plan, aheadX, aheadZ);
  }

  makeWay(other) {
    if (this.bed !== null || this.engagement === Engagement.TALKING) return;
    this.giveWay.stepAwayFrom(this, other);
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
