import { Ability, abilityModifier, mapAbilities } from '../character/abilities.js';
import { Skill } from '../character/skills.js';
import { Luck } from '../combat/rolls.js';

export const StatBlock = Object.freeze({
  COMMONER: 'commoner',
  GUARD: 'guard',
  NOBLE: 'noble',
  PRIEST_ACOLYTE: 'priest-acolyte',
  SCOUT: 'scout',
});

export const NpcGear = Object.freeze({
  CLUB: 'club',
  CHAIN_SHIRT: 'chain-shirt',
  SHIELD: 'shield',
  SPEAR: 'spear',
  BREASTPLATE: 'breastplate',
  RAPIER: 'rapier',
  HOLY_SYMBOL: 'holy-symbol',
  MACE: 'mace',
  LEATHER_ARMOR: 'leather-armor',
  LONGBOW: 'longbow',
  SHORTSWORD: 'shortsword',
});

const SRD_PROFICIENCY_BONUS = 2;

function scores(strength, dexterity, constitution, intelligence, wisdom, charisma) {
  return Object.freeze({
    [Ability.STRENGTH]: strength,
    [Ability.DEXTERITY]: dexterity,
    [Ability.CONSTITUTION]: constitution,
    [Ability.INTELLIGENCE]: intelligence,
    [Ability.WISDOM]: wisdom,
    [Ability.CHARISMA]: charisma,
  });
}

function block(id, name, { armorClass, hitPoints, hitDice, abilityScores, skills = {}, gear }) {
  return Object.freeze({
    id, name, armorClass, hitPoints, hitDice, abilityScores, gear: Object.freeze(gear), skills: Object.freeze(skills),
    proficiencyBonus: SRD_PROFICIENCY_BONUS,
  });
}

export const STAT_BLOCKS = Object.freeze({
  [StatBlock.COMMONER]: block(StatBlock.COMMONER, 'Commoner', {
    armorClass: 10, hitPoints: 4, hitDice: '1d8', abilityScores: scores(10, 10, 10, 10, 10, 10), gear: [NpcGear.CLUB],
  }),
  [StatBlock.GUARD]: block(StatBlock.GUARD, 'Guard', {
    armorClass: 16, hitPoints: 11, hitDice: '2d8 + 2', abilityScores: scores(13, 12, 12, 10, 11, 10),
    skills: { [Skill.PERCEPTION]: 2 }, gear: [NpcGear.CHAIN_SHIRT, NpcGear.SHIELD, NpcGear.SPEAR],
  }),
  [StatBlock.NOBLE]: block(StatBlock.NOBLE, 'Noble', {
    armorClass: 15, hitPoints: 9, hitDice: '2d8', abilityScores: scores(11, 12, 11, 12, 14, 16),
    skills: { [Skill.DECEPTION]: 5, [Skill.INSIGHT]: 4, [Skill.PERSUASION]: 5 }, gear: [NpcGear.BREASTPLATE, NpcGear.RAPIER],
  }),
  [StatBlock.PRIEST_ACOLYTE]: block(StatBlock.PRIEST_ACOLYTE, 'Priest Acolyte', {
    armorClass: 13, hitPoints: 11, hitDice: '2d8 + 2', abilityScores: scores(14, 10, 12, 10, 14, 11),
    skills: { [Skill.MEDICINE]: 4, [Skill.RELIGION]: 2 }, gear: [NpcGear.CHAIN_SHIRT, NpcGear.HOLY_SYMBOL, NpcGear.MACE],
  }),
  [StatBlock.SCOUT]: block(StatBlock.SCOUT, 'Scout', {
    armorClass: 13, hitPoints: 16, hitDice: '3d8 + 3', abilityScores: scores(11, 14, 12, 11, 13, 11),
    skills: { [Skill.NATURE]: 4, [Skill.PERCEPTION]: 5, [Skill.STEALTH]: 6, [Skill.SURVIVAL]: 5 },
    gear: [NpcGear.LEATHER_ARMOR, NpcGear.LONGBOW, NpcGear.SHORTSWORD],
  }),
});

export function statsOfBlock(statBlockId) {
  const statBlock = STAT_BLOCKS[statBlockId];
  return Object.freeze({
    modifiers: mapAbilities((ability) => abilityModifier(statBlock.abilityScores[ability])),
    proficiencyBonus: statBlock.proficiencyBonus,
    skills: Object.entries(statBlock.skills).map(([skill, bonus]) => ({ skill, bonus })),
    luck: Luck.NONE,
    armorClass: statBlock.armorClass,
    hitPoints: statBlock.hitPoints,
  });
}
