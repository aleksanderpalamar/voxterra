import { Ability, abilityModifier, mapAbilities } from './abilities.js';
import { BACKGROUNDS } from './backgrounds.js';
import { CLASSES } from './classes.js';
import { SKILLS } from './skills.js';
import { Luck } from '../combat/rolls.js';
import { SPECIES, SpeciesFeature, resolveSpeciesTraits } from './species.js';

const LEVEL_ONE_PROFICIENCY_BONUS = 2;
const UNARMORED_BASE_AC = 10;

function proficientSkills(character, modifiers, proficiencyBonus) {
  const skills = [...BACKGROUNDS[character.background].skills, character.skillChoice].filter((skill) => skill !== null);
  return skills
    .map((skill) => ({ skill, bonus: modifiers[SKILLS[skill].ability] + proficiencyBonus }))
    .sort((a, b) => SKILLS[a.skill].name.localeCompare(SKILLS[b.skill].name));
}

function hitPointMaximum(character, characterClass, modifiers) {
  const toughness = SPECIES[character.species].hitPointBonusPerLevel * character.level;
  return characterClass.hitDie + modifiers[Ability.CONSTITUTION] + toughness;
}

export function deriveStats(character) {
  const characterClass = CLASSES[character.characterClass];
  const modifiers = mapAbilities((ability) => abilityModifier(character.abilityScores[ability]));
  const proficiencyBonus = LEVEL_ONE_PROFICIENCY_BONUS;
  const savingThrows = mapAbilities((ability) =>
    modifiers[ability] + (characterClass.savingThrows.includes(ability) ? proficiencyBonus : 0));
  const { speed, darkvision, resistances } = resolveSpeciesTraits(character.species, character.lineage);
  const features = SPECIES[character.species].features;
  return {
    modifiers,
    proficiencyBonus,
    savingThrows,
    hitPoints: hitPointMaximum(character, characterClass, modifiers),
    armorClass: UNARMORED_BASE_AC + modifiers[Ability.DEXTERITY],
    initiative: modifiers[Ability.DEXTERITY],
    speed,
    darkvision,
    size: character.size,
    resistances,
    luck: features.includes(SpeciesFeature.LUCK) ? Luck.REROLL_ONES : Luck.NONE,
    skills: proficientSkills(character, modifiers, proficiencyBonus),
    feats: [BACKGROUNDS[character.background].feat, character.featChoice].filter((feat) => feat !== null),
  };
}
