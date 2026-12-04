import { InfluenceApproach, InfluenceOutcome, resolveInfluence } from './influence.js';
import { SocialDeed, attitudeOf } from './reputation.js';

export const EncounterOutcome = Object.freeze({
  ...InfluenceOutcome,
  LOCKED_OUT: 'locked-out',
});

const GENTLE_DEEDS = Object.freeze({ [InfluenceOutcome.COMPLIED]: SocialDeed.CHARMED, [InfluenceOutcome.FAILED]: SocialDeed.REBUFFED });

const DEEDS = Object.freeze({
  [InfluenceApproach.PERSUADE]: GENTLE_DEEDS,
  [InfluenceApproach.AMUSE]: GENTLE_DEEDS,
  [InfluenceApproach.INTIMIDATE]: Object.freeze({ [InfluenceOutcome.COMPLIED]: SocialDeed.COERCED, [InfluenceOutcome.FAILED]: SocialDeed.THREAT_FAILED }),
  [InfluenceApproach.DECEIVE]: Object.freeze({ [InfluenceOutcome.COMPLIED]: SocialDeed.DECEIVED, [InfluenceOutcome.FAILED]: SocialDeed.LIE_CAUGHT }),
});

function deedFor(approach, result) {
  if (result.check === null) return null;
  return DEEDS[approach][result.outcome];
}

export class SocialEncounters {
  constructor({ roll, ledger, lockouts, bias = () => 0 }) {
    this.roll = roll;
    this.bias = bias;
    this.ledger = ledger;
    this.lockouts = lockouts;
  }

  attitude(subject, target) {
    return attitudeOf(this.ledger.standing(subject, target.affiliation) + this.bias(subject, target));
  }

  influence({ subject, stats }, target, request, now) {
    if (this.lockouts.isLocked(subject, target.id, request.id, now)) {
      return Object.freeze({ outcome: EncounterOutcome.LOCKED_OUT, check: null, deed: null });
    }
    const result = resolveInfluence(this.roll, {
      willingness: request.willingness,
      approach: request.approach,
      attitude: this.attitude(subject, target),
      influencer: stats,
      targetIntelligence: target.intelligence,
    });
    if (result.outcome === InfluenceOutcome.FAILED) this.lockouts.lock(subject, target.id, request.id, now);
    const deed = deedFor(request.approach, result);
    if (deed !== null) this.ledger.record(subject, target.affiliation, deed);
    return Object.freeze({ ...result, deed });
  }
}
