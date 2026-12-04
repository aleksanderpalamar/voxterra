export const YIELD_AFTER = 1;
export const YIELD_SECONDS = 1.5;
const CLOSE_MARGIN = 0.4;

function outranks(other, mover) {
  if (other.npc === undefined) return true;
  return other.walking === true && other.id < mover.id;
}

function isClose(mover, other) {
  const reach = (mover.body.width + other.body.width) / 2 + CLOSE_MARGIN;
  return Math.hypot(other.position.x - mover.position.x, other.position.z - mover.position.z) < reach;
}

export class GiveWay {
  constructor() {
    this.remaining = 0;
    this.away = null;
  }

  consider(mover, neighbours) {
    const blocker = neighbours.find((other) => other !== mover && outranks(other, mover) && isClose(mover, other));
    if (blocker === undefined) return false;
    this.stepAwayFrom(mover, blocker);
    return true;
  }

  stepAwayFrom(mover, other) {
    const dx = mover.position.x - other.position.x;
    const dz = mover.position.z - other.position.z;
    const length = Math.hypot(dx, dz) || 1;
    this.away = Object.freeze({ x: dx / length, z: dz / length });
    this.remaining = YIELD_SECONDS;
  }

  step(dt) {
    if (this.remaining <= 0) return null;
    this.remaining -= dt;
    return this.away;
  }
}

export function askToPass(mover, neighbours) {
  neighbours
    .filter((other) => other !== mover && other.npc !== undefined && other.walking === false && isClose(mover, other))
    .forEach((other) => other.makeWay(mover));
}
