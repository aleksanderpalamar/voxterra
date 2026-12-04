import { ReputationScope } from './reputation.js';

export const Trust = Object.freeze({
  DISTRUSTED: 'distrusted',
  UNKNOWN: 'unknown',
  TRUSTED: 'trusted',
});

export const TRUSTED_STANDING = 6;
export const DISTRUSTED_STANDING = -6;

export function localTrust(memory, subject, settlementId) {
  if (memory.thefts.isThiefIn(settlementId)) return Trust.DISTRUSTED;
  const score = memory.ledger.score(subject, ReputationScope.SETTLEMENT, settlementId);
  if (score >= TRUSTED_STANDING) return Trust.TRUSTED;
  if (score <= DISTRUSTED_STANDING) return Trust.DISTRUSTED;
  return Trust.UNKNOWN;
}
