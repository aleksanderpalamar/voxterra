import { DIPLOMATIC_STATES, clampRelation, nextState, stateForScore } from './diplomacy.js';

export const DiplomaticEvent = Object.freeze({
  TRADE: 'trade',
  RESOURCE_SCARCITY: 'resource-scarcity',
  TERRITORIAL_DISPUTE: 'territorial-dispute',
  PLAYER_MEDIATION: 'player-mediation',
  PLAYER_PROVOCATION: 'player-provocation',
});

export const EVENT_SHIFTS = Object.freeze({
  [DiplomaticEvent.TRADE]: 4,
  [DiplomaticEvent.RESOURCE_SCARCITY]: -6,
  [DiplomaticEvent.TERRITORIAL_DISPUTE]: -10,
  [DiplomaticEvent.PLAYER_MEDIATION]: 8,
  [DiplomaticEvent.PLAYER_PROVOCATION]: -8,
});

function pairKey(first, second) {
  if (first === second) throw new RangeError(`a faction has no relation with itself: ${first}`);
  return JSON.stringify([first, second].sort());
}

function relation(score, state) {
  return Object.freeze({ score, state });
}

function isEntry(entry) {
  if (!Array.isArray(entry) || entry.length !== 2) return false;
  const [key, value] = entry;
  return typeof key === 'string' && Number.isFinite(value?.score) && DIPLOMATIC_STATES.includes(value?.state);
}

const NEUTRAL = relation(0, stateForScore(0));

export class FactionRelations {
  constructor(entries = []) {
    this.relations = new Map(entries.map(([key, value]) => [key, relation(clampRelation(value.score), value.state)]));
  }

  establish(first, second, score) {
    const clamped = clampRelation(score);
    this.relations.set(pairKey(first, second), relation(clamped, stateForScore(clamped)));
  }

  has(first, second) {
    return this.relations.has(pairKey(first, second));
  }

  between(first, second) {
    return this.relations.get(pairKey(first, second)) ?? NEUTRAL;
  }

  shift(first, second, delta) {
    const before = this.between(first, second);
    const score = clampRelation(before.score + delta);
    const after = relation(score, nextState(before.state, score));
    this.relations.set(pairKey(first, second), after);
    return Object.freeze({ from: before.state, to: after.state, score });
  }

  apply(first, second, event) {
    return this.shift(first, second, EVENT_SHIFTS[event]);
  }

  toJSON() {
    return [...this.relations.entries()];
  }

  static fromJSON(data) {
    if (!Array.isArray(data)) return new FactionRelations();
    return new FactionRelations(data.filter(isEntry));
  }
}
