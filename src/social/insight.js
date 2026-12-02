import { ContestResult, rollContest, skillBonus } from '../character/abilityCheck.js';
import { Skill } from '../character/skills.js';

export const IntentReading = Object.freeze({
  REVEALED: 'revealed',
  CONCEALED: 'concealed',
});

function side(stats, skill) {
  return { bonus: skillBonus(stats, skill), luck: stats.luck };
}

export function readIntentions(roll, observer, target) {
  const contest = rollContest(roll, side(observer, Skill.INSIGHT), side(target, Skill.DECEPTION));
  const reading = contest.result === ContestResult.FIRST ? IntentReading.REVEALED : IntentReading.CONCEALED;
  return Object.freeze({ reading, contest });
}
