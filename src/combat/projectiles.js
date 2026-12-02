import { raycastVoxels } from '../interaction/voxelRaycast.js';

export const ImpactKind = Object.freeze({
  BLOCK: 'block',
  SPENT: 'spent',
});

function scaled({ x, y, z }, factor) {
  return { x: x * factor, y: y * factor, z: z * factor };
}

export class Projectiles {
  constructor() {
    this.list = [];
    this.nextId = 1;
  }

  launch({ origin, direction, speed, gravity, maxDistance, payload }) {
    const { x, y, z } = origin;
    this.list.push({ id: this.nextId, position: { x, y, z }, velocity: scaled(direction, speed), gravity, maxDistance, traveled: 0, payload });
    this.nextId += 1;
  }

  update(dt, isSolidAt, onImpact) {
    this.list = this.list.filter((projectile) => {
      const impact = this.advance(projectile, dt, isSolidAt);
      if (impact === null) return true;
      onImpact(impact);
      return false;
    });
  }

  advance(projectile, dt, isSolidAt) {
    projectile.velocity.y -= projectile.gravity * dt;
    const { velocity, position } = projectile;
    const length = Math.hypot(velocity.x, velocity.y, velocity.z) * dt;
    if (length === 0) return null;
    const direction = scaled(velocity, dt / length);
    const hit = raycastVoxels(position, direction, length, isSolidAt);
    const travel = hit === null ? length : hit.distance;
    Object.assign(position, {
      x: position.x + direction.x * travel,
      y: position.y + direction.y * travel,
      z: position.z + direction.z * travel,
    });
    projectile.traveled += travel;
    if (hit !== null) return { kind: ImpactKind.BLOCK, projectile, block: hit.position, normal: hit.normal };
    if (projectile.traveled >= projectile.maxDistance) return { kind: ImpactKind.SPENT, projectile, block: null, normal: null };
    return null;
  }
}
