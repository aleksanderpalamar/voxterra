import { Favor } from '../trade/haggling.js';

export const FAVOR_HOURS = 24;

function favorKey(subject, npcId) {
  return JSON.stringify([subject, npcId]);
}

function isEntry(entry) {
  return Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'string'
    && Array.isArray(entry[1]) && Object.values(Favor).includes(entry[1][0]) && Number.isFinite(entry[1][1]);
}

export class Favors {
  constructor(entries = []) {
    this.granted = new Map(entries);
  }

  grant(subject, npcId, favor, now) {
    this.granted.set(favorKey(subject, npcId), [favor, now + FAVOR_HOURS]);
  }

  active(subject, npcId, now) {
    const entry = this.granted.get(favorKey(subject, npcId));
    if (entry === undefined || now >= entry[1]) return Favor.NONE;
    return entry[0];
  }

  prune(now) {
    for (const [key, [, until]] of this.granted) if (now >= until) this.granted.delete(key);
  }

  toJSON() {
    return [...this.granted.entries()];
  }

  static fromJSON(data) {
    if (!Array.isArray(data)) return new Favors();
    return new Favors(data.filter(isEntry));
  }
}
