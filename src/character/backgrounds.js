import { Ability } from './abilities.js';
import { OriginFeat } from './feats.js';
import { Skill } from './skills.js';

export const Background = Object.freeze({
  ACOLYTE: 'acolyte',
  CRIMINAL: 'criminal',
  SAGE: 'sage',
  SOLDIER: 'soldier',
});

export const BACKGROUNDS = Object.freeze({
  [Background.ACOLYTE]: {
    id: Background.ACOLYTE,
    startingGold: 8,
    name: 'Acolyte',
    abilities: [Ability.INTELLIGENCE, Ability.WISDOM, Ability.CHARISMA],
    feat: OriginFeat.MAGIC_INITIATE_CLERIC,
    skills: [Skill.INSIGHT, Skill.RELIGION],
  },
  [Background.CRIMINAL]: {
    id: Background.CRIMINAL,
    startingGold: 16,
    name: 'Criminal',
    abilities: [Ability.DEXTERITY, Ability.CONSTITUTION, Ability.INTELLIGENCE],
    feat: OriginFeat.ALERT,
    skills: [Skill.SLEIGHT_OF_HAND, Skill.STEALTH],
  },
  [Background.SAGE]: {
    id: Background.SAGE,
    startingGold: 8,
    name: 'Sage',
    abilities: [Ability.CONSTITUTION, Ability.INTELLIGENCE, Ability.WISDOM],
    feat: OriginFeat.MAGIC_INITIATE_WIZARD,
    skills: [Skill.ARCANA, Skill.HISTORY],
  },
  [Background.SOLDIER]: {
    id: Background.SOLDIER,
    startingGold: 14,
    name: 'Soldier',
    abilities: [Ability.STRENGTH, Ability.DEXTERITY, Ability.CONSTITUTION],
    feat: OriginFeat.SAVAGE_ATTACKER,
    skills: [Skill.ATHLETICS, Skill.INTIMIDATION],
  },
});
