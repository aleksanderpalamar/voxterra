import { Ability, mapAbilities } from '../src/character/abilities.js';
import { Skill } from '../src/character/skills.js';
import { Luck } from '../src/combat/rolls.js';

export function sequence(...values) {
  const queue = [...values];
  return () => {
    if (queue.length === 0) throw new Error('sequence exhausted');
    return queue.shift();
  };
}

export function socialStats({ charisma = 0, wisdom = 0, skills = [], luck = Luck.NONE } = {}) {
  const modifiers = mapAbilities(() => 0);
  modifiers[Ability.CHARISMA] = charisma;
  modifiers[Ability.WISDOM] = wisdom;
  return { modifiers, proficiencyBonus: 2, skills, luck };
}

export const BARD = socialStats({ charisma: 3, skills: [{ skill: Skill.PERSUASION, bonus: 5 }] });

export const AFFILIATION = Object.freeze({ npcId: 'npc-1', settlementId: 'town-1', factionId: 'guild-1' });
