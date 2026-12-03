import { anyCellInBox, blockBox, bodyBox, boxesOverlap } from './aabb.js';

const MAX_STEP_DISTANCE = 0.35;
const SKIN = 1e-4;
const AXIS_ORDER = Object.freeze(['y', 'x', 'z']);

const AXIS_BOUNDS = Object.freeze({
  x: { min: 'minX', max: 'maxX' },
  y: { min: 'minY', max: 'maxY' },
  z: { min: 'minZ', max: 'maxZ' },
});

export const Contact = Object.freeze({
  NONE: 'none',
  NEGATIVE: 'negative',
  POSITIVE: 'positive',
});

function stepCount(velocity, dt) {
  const largest = Math.max(Math.abs(velocity.x), Math.abs(velocity.y), Math.abs(velocity.z)) * dt;
  return Math.max(1, Math.ceil(largest / MAX_STEP_DISTANCE));
}

const noShape = () => null;

function partBox(x, y, z, part) {
  return {
    minX: x + part.min[0], minY: y + part.min[1], minZ: z + part.min[2],
    maxX: x + part.max[0], maxY: y + part.max[1], maxZ: z + part.max[2],
  };
}

export class VoxelCollider {
  constructor(isSolid, shapeAt = noShape) {
    this.isSolid = isSolid;
    this.shapeAt = shapeAt;
  }

  cellBoxes(x, y, z) {
    const shape = this.shapeAt(x, y, z);
    return shape === null ? [blockBox(x, y, z)] : shape.map((part) => partBox(x, y, z, part));
  }

  overlapping(position, body) {
    const box = bodyBox(position, body);
    const hits = [];
    anyCellInBox(box, (x, y, z) => {
      if (this.isSolid(x, y, z)) hits.push(...this.cellBoxes(x, y, z).filter((cell) => boxesOverlap(cell, box)));
      return false;
    });
    return hits;
  }

  collides(position, body) {
    return this.overlapping(position, body).length > 0;
  }

  move(position, velocity, dt, body) {
    const steps = stepCount(velocity, dt);
    const stepDt = dt / steps;
    const report = { grounded: false, blockedHorizontally: false };
    for (let step = 0; step < steps; step++) {
      for (const axis of AXIS_ORDER) {
        const contact = this.moveAxis(position, velocity, axis, velocity[axis] * stepDt, body);
        if (contact === Contact.NONE) continue;
        if (axis === 'y') report.grounded ||= contact === Contact.NEGATIVE;
        else report.blockedHorizontally = true;
      }
    }
    return report;
  }

  moveAxis(position, velocity, axis, delta, body) {
    if (delta === 0) return Contact.NONE;
    position[axis] += delta;
    const hits = this.overlapping(position, body);
    if (hits.length === 0) return Contact.NONE;
    position[axis] = this.resolvedCoordinate(position, axis, delta, body, hits);
    velocity[axis] = 0;
    return delta < 0 ? Contact.NEGATIVE : Contact.POSITIVE;
  }

  resolvedCoordinate(position, axis, delta, body, hits) {
    const box = bodyBox(position, body);
    const bounds = AXIS_BOUNDS[axis];
    if (delta > 0) {
      const extent = box[bounds.max] - position[axis];
      return Math.min(...hits.map((hit) => hit[bounds.min])) - extent - SKIN;
    }
    const extent = position[axis] - box[bounds.min];
    return Math.max(...hits.map((hit) => hit[bounds.max])) + extent + SKIN;
  }
}
