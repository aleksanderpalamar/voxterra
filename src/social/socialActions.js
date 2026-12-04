import { IntentReading, readIntentions } from './insight.js';
import { EncounterOutcome, SocialEncounters } from './socialEncounter.js';
import { InfluenceApproach, InfluenceOutcome } from './influence.js';
import { INSIGHT_REQUEST, REQUESTS, SocialRequest } from './requests.js';
import { Favor } from '../trade/haggling.js';

export const InsightOutcome = Object.freeze({
  ...IntentReading,
  LOCKED_OUT: 'locked-out',
});

export class SocialActions {
  constructor({ memory, roll, subject, bias }) {
    this.memory = memory;
    this.roll = roll;
    this.subject = subject;
    this.encounters = new SocialEncounters({ roll, ledger: memory.ledger, lockouts: memory.lockouts, bias });
  }

  attitude(npc) {
    return this.encounters.attitude(this.subject, npc);
  }

  favor(npc, now) {
    return this.memory.favors.active(this.subject, npc.id, now);
  }

  askNews(npc, stats, now) {
    return this.request(npc, stats, SocialRequest.NEWS, InfluenceApproach.PERSUADE, now);
  }

  askDiscount(npc, stats, approach, now) {
    const result = this.request(npc, stats, SocialRequest.DISCOUNT, approach, now);
    if (result.outcome === InfluenceOutcome.COMPLIED) this.memory.favors.grant(this.subject, npc.id, Favor.DISCOUNT, now);
    return result;
  }

  request(npc, stats, requestId, approach, now) {
    const request = { ...REQUESTS[requestId], approach };
    return this.encounters.influence({ subject: this.subject, stats }, npc, request, now);
  }

  readIntentions(npc, stats, now) {
    const { lockouts } = this.memory;
    if (lockouts.isLocked(this.subject, npc.id, INSIGHT_REQUEST, now)) return Object.freeze({ reading: InsightOutcome.LOCKED_OUT, contest: null });
    const result = readIntentions(this.roll, stats, npc.stats);
    if (result.reading === IntentReading.CONCEALED) lockouts.lock(this.subject, npc.id, INSIGHT_REQUEST, now);
    return result;
  }
}

export { EncounterOutcome };
