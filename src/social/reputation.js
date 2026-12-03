import { Attitude } from './attitude.js';

export const REPUTATION_LIMIT = 100;
export const FRIENDLY_REPUTATION = 25;
export const HOSTILE_REPUTATION = -25;

export const ReputationScope = Object.freeze({
  NPC: 'npc',
  SETTLEMENT: 'settlement',
  FACTION: 'faction',
});

export const SocialDeed = Object.freeze({
  CHARMED: 'charmed',
  REBUFFED: 'rebuffed',
  COERCED: 'coerced',
  THREAT_FAILED: 'threat-failed',
  DECEIVED: 'deceived',
  LIE_CAUGHT: 'lie-caught',
  THEFT: 'theft',
});

function deed(npc, settlement, faction) {
  return Object.freeze({ [ReputationScope.NPC]: npc, [ReputationScope.SETTLEMENT]: settlement, [ReputationScope.FACTION]: faction });
}

export const DEED_EFFECTS = Object.freeze({
  [SocialDeed.CHARMED]: deed(5, 2, 1),
  [SocialDeed.REBUFFED]: deed(-1, 0, 0),
  [SocialDeed.COERCED]: deed(-8, -3, -1),
  [SocialDeed.THREAT_FAILED]: deed(-12, -4, -2),
  [SocialDeed.DECEIVED]: deed(0, 0, 0),
  [SocialDeed.LIE_CAUGHT]: deed(-15, -5, -2),
  [SocialDeed.THEFT]: deed(0, -20, -4),
});

export const STANDING_WEIGHTS = Object.freeze({
  [ReputationScope.NPC]: 1,
  [ReputationScope.SETTLEMENT]: 0.5,
  [ReputationScope.FACTION]: 0.25,
});

export function clampReputation(score) {
  return Math.max(-REPUTATION_LIMIT, Math.min(REPUTATION_LIMIT, score));
}

export function attitudeOf(standing) {
  if (standing >= FRIENDLY_REPUTATION) return Attitude.FRIENDLY;
  if (standing <= HOSTILE_REPUTATION) return Attitude.HOSTILE;
  return Attitude.INDIFFERENT;
}
