export const INFLUENCE_RETRY_HOURS = 24;

function lockoutKey(subject, targetId, requestId) {
  return JSON.stringify([subject, targetId, requestId]);
}

function isEntry(entry) {
  return Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string' && Number.isFinite(entry[1]);
}

export class InfluenceLockouts {
  constructor(entries = []) {
    this.until = new Map(entries);
  }

  lock(subject, targetId, requestId, now) {
    this.until.set(lockoutKey(subject, targetId, requestId), now + INFLUENCE_RETRY_HOURS);
  }

  isLocked(subject, targetId, requestId, now) {
    const until = this.until.get(lockoutKey(subject, targetId, requestId));
    return until !== undefined && now < until;
  }

  prune(now) {
    for (const [key, until] of this.until) if (now >= until) this.until.delete(key);
  }

  toJSON() {
    return [...this.until.entries()];
  }

  static fromJSON(data) {
    if (!Array.isArray(data)) return new InfluenceLockouts();
    return new InfluenceLockouts(data.filter(isEntry));
  }
}
