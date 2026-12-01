export const Ability = Object.freeze({
  STRENGTH: 'strength',
  DEXTERITY: 'dexterity',
  CONSTITUTION: 'constitution',
  INTELLIGENCE: 'intelligence',
  WISDOM: 'wisdom',
  CHARISMA: 'charisma',
});

export const ABILITIES = Object.freeze(Object.values(Ability));

export function abilityModifier(score) {
  return Math.floor((score - 10) / 2);
}

export function isAbilityScores(scores) {
  if (typeof scores !== 'object' || scores === null) return false;
  return ABILITIES.every((ability) => Number.isInteger(scores[ability]));
}

export function mapAbilities(transform) {
  return Object.fromEntries(ABILITIES.map((ability) => [ability, transform(ability)]));
}
