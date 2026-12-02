function useKey(npcId, service, day) {
  return JSON.stringify([npcId, service, day]);
}

function dayOf(key) {
  return JSON.parse(key)[2];
}

function isEntry(entry) {
  if (!Array.isArray(entry) || entry.length !== 2 || !Number.isInteger(entry[1]) || entry[1] < 1) return false;
  try {
    const [npcId, service, day] = JSON.parse(entry[0]);
    return typeof npcId === 'string' && typeof service === 'string' && Number.isInteger(day);
  } catch {
    return false;
  }
}

export class ServiceUses {
  constructor(entries = []) {
    this.uses = new Map(entries);
  }

  count(npcId, service, day) {
    return this.uses.get(useKey(npcId, service, day)) ?? 0;
  }

  record(npcId, service, day) {
    this.uses.set(useKey(npcId, service, day), this.count(npcId, service, day) + 1);
  }

  prune(day) {
    for (const key of this.uses.keys()) if (dayOf(key) < day) this.uses.delete(key);
  }

  toJSON() {
    return [...this.uses.entries()];
  }

  static fromJSON(data) {
    if (!Array.isArray(data)) return new ServiceUses();
    return new ServiceUses(data.filter(isEntry));
  }
}
