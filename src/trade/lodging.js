export const LODGING_HOURS = 24;

function isPass(data) {
  return typeof data === 'object' && data !== null && typeof data.settlementId === 'string' && Number.isFinite(data.until);
}

export class Lodging {
  constructor(pass = null) {
    this.pass = pass;
  }

  grant(settlementId, now) {
    this.pass = Object.freeze({ settlementId, until: now + LODGING_HOURS });
  }

  validAt(now) {
    if (this.pass === null || now >= this.pass.until) return null;
    return this.pass.settlementId;
  }

  toJSON() {
    return this.pass;
  }

  static fromJSON(data) {
    return new Lodging(isPass(data) ? Object.freeze({ settlementId: data.settlementId, until: data.until }) : null);
  }
}

export function insideBounds(bounds, position) {
  return position.x >= bounds.minX && position.x <= bounds.maxX + 1 && position.z >= bounds.minZ && position.z <= bounds.maxZ + 1;
}
