import { Ability } from './abilities.js';

export const CharacterClass = Object.freeze({
  WIZARD: 'wizard',
  DRUID: 'druid',
  RANGER: 'ranger',
  FIGHTER: 'fighter',
});

const SUBCLASS_LEVEL = 3;

function subclass(id, name) {
  return Object.freeze({ id, name, level: SUBCLASS_LEVEL });
}

export const CLASSES = Object.freeze({
  [CharacterClass.WIZARD]: {
    id: CharacterClass.WIZARD,
    name: 'Wizard',
    hitDie: 6,
    primaryAbilities: [Ability.INTELLIGENCE],
    savingThrows: [Ability.INTELLIGENCE, Ability.WISDOM],
    subclasses: [subclass('evoker', 'Evoker')],
  },
  [CharacterClass.DRUID]: {
    id: CharacterClass.DRUID,
    name: 'Druid',
    hitDie: 8,
    primaryAbilities: [Ability.WISDOM],
    savingThrows: [Ability.INTELLIGENCE, Ability.WISDOM],
    subclasses: [subclass('circle-of-the-land', 'Circle of the Land')],
  },
  [CharacterClass.RANGER]: {
    id: CharacterClass.RANGER,
    name: 'Ranger',
    hitDie: 10,
    primaryAbilities: [Ability.DEXTERITY, Ability.WISDOM],
    savingThrows: [Ability.STRENGTH, Ability.DEXTERITY],
    subclasses: [subclass('hunter', 'Hunter')],
  },
  [CharacterClass.FIGHTER]: {
    id: CharacterClass.FIGHTER,
    name: 'Fighter',
    hitDie: 10,
    primaryAbilities: [Ability.STRENGTH, Ability.DEXTERITY],
    savingThrows: [Ability.STRENGTH, Ability.CONSTITUTION],
    subclasses: [subclass('champion', 'Champion')],
  },
});

export function findSubclass(classId, subclassId) {
  const characterClass = CLASSES[classId];
  if (!characterClass) return null;
  return characterClass.subclasses.find(({ id }) => id === subclassId) ?? null;
}
