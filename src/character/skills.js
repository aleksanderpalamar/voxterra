import { Ability } from './abilities.js';

export const Skill = Object.freeze({
  ACROBATICS: 'acrobatics',
  ANIMAL_HANDLING: 'animal-handling',
  ARCANA: 'arcana',
  ATHLETICS: 'athletics',
  DECEPTION: 'deception',
  HISTORY: 'history',
  INSIGHT: 'insight',
  INTIMIDATION: 'intimidation',
  INVESTIGATION: 'investigation',
  MEDICINE: 'medicine',
  NATURE: 'nature',
  PERCEPTION: 'perception',
  PERFORMANCE: 'performance',
  PERSUASION: 'persuasion',
  RELIGION: 'religion',
  SLEIGHT_OF_HAND: 'sleight-of-hand',
  STEALTH: 'stealth',
  SURVIVAL: 'survival',
});

function skill(id, name, ability) {
  return Object.freeze({ id, name, ability });
}

export const SKILLS = Object.freeze({
  [Skill.ACROBATICS]: skill(Skill.ACROBATICS, 'Acrobatics', Ability.DEXTERITY),
  [Skill.ANIMAL_HANDLING]: skill(Skill.ANIMAL_HANDLING, 'Animal Handling', Ability.WISDOM),
  [Skill.ARCANA]: skill(Skill.ARCANA, 'Arcana', Ability.INTELLIGENCE),
  [Skill.ATHLETICS]: skill(Skill.ATHLETICS, 'Athletics', Ability.STRENGTH),
  [Skill.DECEPTION]: skill(Skill.DECEPTION, 'Deception', Ability.CHARISMA),
  [Skill.HISTORY]: skill(Skill.HISTORY, 'History', Ability.INTELLIGENCE),
  [Skill.INSIGHT]: skill(Skill.INSIGHT, 'Insight', Ability.WISDOM),
  [Skill.INTIMIDATION]: skill(Skill.INTIMIDATION, 'Intimidation', Ability.CHARISMA),
  [Skill.INVESTIGATION]: skill(Skill.INVESTIGATION, 'Investigation', Ability.INTELLIGENCE),
  [Skill.MEDICINE]: skill(Skill.MEDICINE, 'Medicine', Ability.WISDOM),
  [Skill.NATURE]: skill(Skill.NATURE, 'Nature', Ability.INTELLIGENCE),
  [Skill.PERCEPTION]: skill(Skill.PERCEPTION, 'Perception', Ability.WISDOM),
  [Skill.PERFORMANCE]: skill(Skill.PERFORMANCE, 'Performance', Ability.CHARISMA),
  [Skill.PERSUASION]: skill(Skill.PERSUASION, 'Persuasion', Ability.CHARISMA),
  [Skill.RELIGION]: skill(Skill.RELIGION, 'Religion', Ability.INTELLIGENCE),
  [Skill.SLEIGHT_OF_HAND]: skill(Skill.SLEIGHT_OF_HAND, 'Sleight of Hand', Ability.DEXTERITY),
  [Skill.STEALTH]: skill(Skill.STEALTH, 'Stealth', Ability.DEXTERITY),
  [Skill.SURVIVAL]: skill(Skill.SURVIVAL, 'Survival', Ability.WISDOM),
});
