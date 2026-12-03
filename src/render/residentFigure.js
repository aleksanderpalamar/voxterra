import { Presence } from '../npc/residentAgent.js';

export const STILL_POSE = Object.freeze({ leftLeg: 0, rightLeg: 0, leftArm: 0, rightArm: 0 });

export function residentFigure(agent) {
  const lying = agent.bed !== null;
  return { visible: lying || agent.presence === Presence.VISIBLE, lying };
}
