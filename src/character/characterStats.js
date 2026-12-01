import { Ability, abilityModifier, mapAbilities } from './abilities.js';
import { CLASSES } from './classes.js';
import { resolveSpeciesTraits } from './species.js';

const LEVEL_ONE_PROFICIENCY_BONUS = 2;
const UNARMORED_BASE_AC = 10;

export function deriveStats(character) {
  const characterClass = CLASSES[character.characterClass];
  const modifiers = mapAbilities((ability) => abilityModifier(character.abilityScores[ability]));
  const proficiencyBonus = LEVEL_ONE_PROFICIENCY_BONUS;
  const savingThrows = mapAbilities((ability) =>
    modifiers[ability] + (characterClass.savingThrows.includes(ability) ? proficiencyBonus : 0));
  const { speed, darkvision } = resolveSpeciesTraits(character.species, character.lineage);
  return {
    modifiers,
    proficiencyBonus,
    savingThrows,
    hitPoints: characterClass.hitDie + modifiers[Ability.CONSTITUTION],
    armorClass: UNARMORED_BASE_AC + modifiers[Ability.DEXTERITY],
    initiative: modifiers[Ability.DEXTERITY],
    speed,
    darkvision,
  };
}
