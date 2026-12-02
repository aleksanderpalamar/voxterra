import { Background } from '../src/character/backgrounds.js';
import { CharacterClass } from '../src/character/classes.js';
import { Skill } from '../src/character/skills.js';
import { ElfLineage, Species } from '../src/character/species.js';

export const RANGER = Object.freeze({
  name: 'Lirael',
  level: 1,
  species: Species.ELF,
  lineage: ElfLineage.WOOD_ELF,
  characterClass: CharacterClass.RANGER,
  subclass: 'hunter',
  background: Background.SOLDIER,
  skillChoice: Skill.PERCEPTION,
  featChoice: null,
  appearance: Object.freeze({ skinTone: 'oak', hairColor: 'auburn' }),
  cantrips: Object.freeze([]),
  size: 'medium',
  spellAbility: null,
  abilityScores: Object.freeze({ strength: 12, dexterity: 17, constitution: 14, intelligence: 8, wisdom: 14, charisma: 10 }),
});
