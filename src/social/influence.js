import { rollAbilityCheck, skillBonus } from '../character/abilityCheck.js';
import { Skill } from '../character/skills.js';
import { influenceMode } from './attitude.js';

export const Willingness = Object.freeze({
  WILLING: 'willing',
  HESITANT: 'hesitant',
  UNWILLING: 'unwilling',
});

export const InfluenceApproach = Object.freeze({
  DECEIVE: 'deceive',
  INTIMIDATE: 'intimidate',
  AMUSE: 'amuse',
  PERSUADE: 'persuade',
});

export const APPROACH_SKILLS = Object.freeze({
  [InfluenceApproach.DECEIVE]: Skill.DECEPTION,
  [InfluenceApproach.INTIMIDATE]: Skill.INTIMIDATION,
  [InfluenceApproach.AMUSE]: Skill.PERFORMANCE,
  [InfluenceApproach.PERSUADE]: Skill.PERSUASION,
});

export const InfluenceOutcome = Object.freeze({
  COMPLIED: 'complied',
  REFUSED: 'refused',
  FAILED: 'failed',
});

export const MINIMUM_INFLUENCE_DC = 15;

export function influenceDC(intelligence) {
  return Math.max(MINIMUM_INFLUENCE_DC, intelligence);
}

function settled(outcome) {
  return Object.freeze({ outcome, check: null });
}

export function resolveInfluence(roll, { willingness, approach, attitude, influencer, targetIntelligence }) {
  if (willingness === Willingness.WILLING) return settled(InfluenceOutcome.COMPLIED);
  if (willingness === Willingness.UNWILLING) return settled(InfluenceOutcome.REFUSED);
  const bonus = skillBonus(influencer, APPROACH_SKILLS[approach]);
  const check = rollAbilityCheck(roll, bonus, influenceDC(targetIntelligence), influenceMode(attitude), influencer.luck);
  return Object.freeze({ outcome: check.success ? InfluenceOutcome.COMPLIED : InfluenceOutcome.FAILED, check });
}
