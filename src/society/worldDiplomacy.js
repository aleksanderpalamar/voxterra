import { FactionRelations } from '../social/factionRelations.js';
import { DIPLOMATIC_STATES } from '../social/diplomacy.js';
import { dailyEvent, driftToward } from './diplomaticCalendar.js';
import { initialRelation } from './initialRelations.js';
import { neighbourRegions } from './regions.js';

export const CHRONICLE_LENGTH = 40;
export const MAX_CATCH_UP_DAYS = 60;
export const TIME_PASSING = 'time-passing';

function isChronicleEntry(entry) {
  return typeof entry === 'object' && entry !== null && Number.isInteger(entry.day)
    && typeof entry.event === 'string' && typeof entry.first === 'string' && typeof entry.second === 'string'
    && DIPLOMATIC_STATES.includes(entry.from) && DIPLOMATIC_STATES.includes(entry.to);
}

export class WorldDiplomacy {
  constructor({ relations = new FactionRelations(), chronicle = [], lastDay = null } = {}) {
    this.relations = relations;
    this.chronicle = chronicle;
    this.lastDay = lastDay;
  }

  introduce(atlas, regionX, regionZ) {
    [{ regionX, regionZ }, ...neighbourRegions(regionX, regionZ)]
      .forEach((region) => atlas.seedRelations(this.relations, region.regionX, region.regionZ));
  }

  pairs() {
    return this.relations.toJSON().map(([key]) => JSON.parse(key));
  }

  catchUp(world, day) {
    if (this.lastDay === null || day <= this.lastDay) {
      this.lastDay = Math.max(this.lastDay ?? day, day);
      return;
    }
    const from = Math.max(this.lastDay + 1, day - MAX_CATCH_UP_DAYS + 1);
    for (let current = from; current <= day; current += 1) this.playDay(world, current);
    this.lastDay = day;
  }

  playDay({ seed, atlas }, day) {
    this.pairs().forEach(([firstId, secondId]) => {
      const first = atlas.factionById(firstId);
      const second = atlas.factionById(secondId);
      if (first === null || second === null) return;
      const event = dailyEvent(seed, first, second, day);
      if (event !== null) this.happen(firstId, secondId, event, day);
      this.drift(firstId, secondId, initialRelation(seed, first, second), day);
    });
  }

  drift(firstId, secondId, baseline, day) {
    const delta = driftToward(this.relations.between(firstId, secondId).score, baseline);
    if (delta === 0) return;
    const change = this.relations.shift(firstId, secondId, delta);
    if (change.from !== change.to) this.record({ day, event: TIME_PASSING, first: firstId, second: secondId, from: change.from, to: change.to });
  }

  happen(firstId, secondId, event, day) {
    const change = this.relations.apply(firstId, secondId, event);
    if (change.from !== change.to) this.record({ day, event, first: firstId, second: secondId, from: change.from, to: change.to });
  }

  intervene(firstId, secondId, event, day) {
    const change = this.relations.apply(firstId, secondId, event);
    this.record({ day, event, first: firstId, second: secondId, from: change.from, to: change.to });
    return change;
  }

  record(entry) {
    this.chronicle = [...this.chronicle, Object.freeze(entry)].slice(-CHRONICLE_LENGTH);
  }

  toJSON() {
    return { relations: this.relations.toJSON(), chronicle: this.chronicle, lastDay: this.lastDay };
  }

  static fromJSON(data) {
    if (typeof data !== 'object' || data === null) return new WorldDiplomacy();
    return new WorldDiplomacy({
      relations: FactionRelations.fromJSON(data.relations),
      chronicle: Array.isArray(data.chronicle) ? data.chronicle.filter(isChronicleEntry).slice(-CHRONICLE_LENGTH) : [],
      lastDay: Number.isInteger(data.lastDay) ? data.lastDay : null,
    });
  }
}
