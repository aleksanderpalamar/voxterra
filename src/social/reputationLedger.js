import { DEED_EFFECTS, ReputationScope, STANDING_WEIGHTS, clampReputation } from './reputation.js';

const SCOPES = Object.freeze(Object.values(ReputationScope));

function ledgerKey(subject, scope, id) {
  return JSON.stringify([subject, scope, id]);
}

function isEntry(entry) {
  if (!Array.isArray(entry) || entry.length !== 2 || !Number.isFinite(entry[1])) return false;
  try {
    const [subject, scope, id] = JSON.parse(entry[0]);
    return typeof subject === 'string' && SCOPES.includes(scope) && typeof id === 'string';
  } catch {
    return false;
  }
}

function affiliationIds(affiliation) {
  return [
    [ReputationScope.NPC, affiliation.npcId],
    [ReputationScope.SETTLEMENT, affiliation.settlementId],
    [ReputationScope.FACTION, affiliation.factionId],
  ].filter(([, id]) => id !== null);
}

export class ReputationLedger {
  constructor(entries = []) {
    this.scores = new Map(entries.map(([key, score]) => [key, clampReputation(score)]));
  }

  score(subject, scope, id) {
    return this.scores.get(ledgerKey(subject, scope, id)) ?? 0;
  }

  adjust(subject, scope, id, delta) {
    const score = clampReputation(this.score(subject, scope, id) + delta);
    this.scores.set(ledgerKey(subject, scope, id), score);
    return score;
  }

  record(subject, affiliation, deed) {
    const effects = DEED_EFFECTS[deed];
    affiliationIds(affiliation).forEach(([scope, id]) => this.adjust(subject, scope, id, effects[scope]));
  }

  standing(subject, affiliation) {
    const weighted = affiliationIds(affiliation)
      .reduce((total, [scope, id]) => total + this.score(subject, scope, id) * STANDING_WEIGHTS[scope], 0);
    return clampReputation(Math.round(weighted));
  }

  toJSON() {
    return [...this.scores.entries()];
  }

  static fromJSON(data) {
    if (!Array.isArray(data)) return new ReputationLedger();
    return new ReputationLedger(data.filter(isEntry));
  }
}
