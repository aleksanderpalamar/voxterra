import { Ability } from './abilities.js';

export const Background = Object.freeze({
  ACOLYTE: 'acolyte',
  CRIMINAL: 'criminal',
  SAGE: 'sage',
  SOLDIER: 'soldier',
});

export const BACKGROUNDS = Object.freeze({
  [Background.ACOLYTE]: {
    id: Background.ACOLYTE,
    name: 'Acolyte',
    abilities: [Ability.INTELLIGENCE, Ability.WISDOM, Ability.CHARISMA],
    feat: 'Magic Initiate (Cleric)',
    skills: ['Insight', 'Religion'],
  },
  [Background.CRIMINAL]: {
    id: Background.CRIMINAL,
    name: 'Criminal',
    abilities: [Ability.DEXTERITY, Ability.CONSTITUTION, Ability.INTELLIGENCE],
    feat: 'Alert',
    skills: ['Sleight of Hand', 'Stealth'],
  },
  [Background.SAGE]: {
    id: Background.SAGE,
    name: 'Sage',
    abilities: [Ability.CONSTITUTION, Ability.INTELLIGENCE, Ability.WISDOM],
    feat: 'Magic Initiate (Wizard)',
    skills: ['Arcana', 'History'],
  },
  [Background.SOLDIER]: {
    id: Background.SOLDIER,
    name: 'Soldier',
    abilities: [Ability.STRENGTH, Ability.DEXTERITY, Ability.CONSTITUTION],
    feat: 'Savage Attacker',
    skills: ['Athletics', 'Intimidation'],
  },
});
