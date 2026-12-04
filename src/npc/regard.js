import { Trust } from '../social/localTrust.js';

export const Regard = Object.freeze({
  COMPANION: 'companion',
  NEIGHBOUR: 'neighbour',
  TRUSTED_VISITOR: 'trusted-visitor',
  UNKNOWN_VISITOR: 'unknown-visitor',
  DISTRUSTED_VISITOR: 'distrusted-visitor',
});

const VISITOR_REGARD = Object.freeze({
  [Trust.TRUSTED]: Regard.TRUSTED_VISITOR,
  [Trust.UNKNOWN]: Regard.UNKNOWN_VISITOR,
  [Trust.DISTRUSTED]: Regard.DISTRUSTED_VISITOR,
});

export const REGARD_SPACE = Object.freeze({
  [Regard.COMPANION]: 0.05,
  [Regard.NEIGHBOUR]: 0.15,
  [Regard.TRUSTED_VISITOR]: 0.15,
  [Regard.UNKNOWN_VISITOR]: 0.6,
  [Regard.DISTRUSTED_VISITOR]: 0.6,
});

export const PATIENCE_SECONDS = 1;

function isCompanion(agent, other) {
  return other.npc.household === agent.npc.household || agent.plan.companions?.get(agent.npc.index) === other.npc.index;
}

function residentRegard(agent, other) {
  if (other.settlementId !== agent.settlementId) return Regard.UNKNOWN_VISITOR;
  return isCompanion(agent, other) ? Regard.COMPANION : Regard.NEIGHBOUR;
}

export function regardOf(agent, other) {
  if (other.npc !== undefined) return residentRegard(agent, other);
  const trust = other.trustIn?.(agent.settlementId) ?? Trust.UNKNOWN;
  return VISITOR_REGARD[trust];
}

export function isWatchful(regard) {
  return regard === Regard.UNKNOWN_VISITOR || regard === Regard.DISTRUSTED_VISITOR;
}

export function personalSpace(mover, other) {
  if (mover.npc === undefined || mover.stuckFor >= PATIENCE_SECONDS) return 0;
  return REGARD_SPACE[regardOf(mover, other)];
}
