import { avoidanceDirection } from './avoidance.js';
import { Recovery } from './navigation/wayfinder.js';
import { YIELD_AFTER, askToPass } from './giveWay.js';

export const RESIDENT_WALK_SPEED = 2.2;
export const ARRIVAL_DISTANCE = 0.35;
export const STUCK_SECONDS = 2.5;
const PROGRESS_EPSILON = 0.05;
const YIELD_PACE = 0.6;

export function steer(agent, dt, waypoint, groundAt, neighbours) {
  const aside = agent.giveWay.step(dt);
  if (aside !== null) {
    walk(agent, aside, YIELD_PACE);
    return;
  }
  const dx = waypoint.x - agent.position.x;
  const dz = waypoint.z - agent.position.z;
  const distance = Math.hypot(dx, dz);
  if (distance < ARRIVAL_DISTANCE) {
    agent.route.shift();
    agent.wayfinder.passedWaypoint();
    agent.resetProgress();
    return;
  }
  agent.yaw = Math.atan2(-dx, -dz);
  const direct = { x: dx / distance, z: dz / distance };
  const heading = avoidanceDirection(agent, direct, neighbours) ?? (agent.stuckFor >= STUCK_SECONDS ? direct : null);
  if (heading === null) {
    agent.velocity.x = agent.velocity.z = 0;
    agent.stuckFor += dt;
    yieldIfJammed(agent, neighbours);
    return;
  }
  trackProgress(agent, dt, distance, waypoint, groundAt);
  if (!yieldIfJammed(agent, neighbours)) walk(agent, heading, 1);
}

function walk(agent, direction, pace) {
  agent.velocity.x = direction.x * RESIDENT_WALK_SPEED * pace;
  agent.velocity.z = direction.z * RESIDENT_WALK_SPEED * pace;
}

function yieldIfJammed(agent, neighbours) {
  if (agent.stuckFor < YIELD_AFTER) return false;
  if (agent.giveWay.consider(agent, neighbours)) {
    agent.resetProgress();
    return true;
  }
  askToPass(agent, neighbours);
  return false;
}

export function standBy(agent, dt) {
  const aside = agent.giveWay.step(dt);
  if (aside === null) agent.velocity.x = agent.velocity.z = 0;
  else walk(agent, aside, YIELD_PACE);
}

function trackProgress(agent, dt, distance, waypoint, groundAt) {
  if (distance < agent.bestDistance - PROGRESS_EPSILON) {
    agent.bestDistance = distance;
    agent.stuckFor = 0;
    return;
  }
  agent.stuckFor += dt;
  if (agent.stuckFor < STUCK_SECONDS) return;
  const { recovery, route } = agent.wayfinder.recover(agent.position, agent.route);
  agent.resetProgress();
  if (recovery !== Recovery.SKIP) {
    agent.route = route;
    return;
  }
  agent.placeAt(waypoint, groundAt);
  agent.route.shift();
  agent.resetProgress();
}
