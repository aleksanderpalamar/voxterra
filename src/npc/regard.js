import { KINSHIP_SPACE, Kinship, kinshipOf } from '../society/kinship.js';

export function speciesOf(other) {
  return other.npc?.species ?? other.species ?? null;
}

export function kinshipWith(agent, other) {
  const species = speciesOf(other);
  if (species === null) return Kinship.FAMILIAR;
  if (agent.plan.culture === undefined) return species === agent.npc.species ? Kinship.KIN : Kinship.FAMILIAR;
  return kinshipOf({ species: agent.npc.species, culture: agent.plan.culture }, species);
}

export const PATIENCE_SECONDS = 1;

export function personalSpace(mover, other) {
  if (mover.npc === undefined || mover.stuckFor >= PATIENCE_SECONDS) return 0;
  return KINSHIP_SPACE[kinshipWith(mover, other)];
}
