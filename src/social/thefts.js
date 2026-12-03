import { SocialDeed } from './reputation.js';

function chestKey({ x, y, z }) {
  return `${x},${y},${z}`;
}

function strings(list) {
  return Array.isArray(list) ? list.filter((value) => typeof value === 'string') : [];
}

export class Thefts {
  constructor({ chests = [], marked = [] } = {}) {
    this.chests = new Set(chests);
    this.marked = new Set(marked);
  }

  record(settlementId, position) {
    const key = chestKey(position);
    if (this.chests.has(key)) return false;
    this.chests.add(key);
    this.marked.add(settlementId);
    return true;
  }

  wasRobbed(position) {
    return this.chests.has(chestKey(position));
  }

  isThiefIn(settlementId) {
    return this.marked.has(settlementId);
  }

  toJSON() {
    return { chests: [...this.chests], marked: [...this.marked] };
  }

  static fromJSON(data) {
    if (typeof data !== 'object' || data === null) return new Thefts();
    return new Thefts({ chests: strings(data.chests), marked: strings(data.marked) });
  }
}

export function commitTheft(memory, subject, owner, position) {
  if (!memory.thefts.record(owner.settlementId, position)) return false;
  memory.ledger.record(subject, { npcId: null, settlementId: owner.settlementId, factionId: owner.factionId }, SocialDeed.THEFT);
  return true;
}
