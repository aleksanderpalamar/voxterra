import { Ability } from '../character/abilities.js';
import { CharacterClass } from '../character/classes.js';
import { Item } from '../inventory/items.js';
import { resolveSpeciesTraits } from '../character/species.js';
import { Spell } from './spells.js';

function caster({ ability, cantripsKnown, cantrips, prepared, alwaysPrepared = [], slots, recommendedCantrips = [] }) {
  return Object.freeze({ ability, cantripsKnown, cantrips, prepared, alwaysPrepared, slots, recommendedCantrips });
}

export const CLASS_SPELLCASTING = Object.freeze({
  [CharacterClass.WIZARD]: caster({
    ability: Ability.INTELLIGENCE,
    cantripsKnown: 3,
    cantrips: [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.ACID_SPLASH, Spell.SHOCKING_GRASP],
    recommendedCantrips: [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.SHOCKING_GRASP],
    prepared: [Spell.MAGIC_MISSILE, Spell.THUNDERWAVE, Spell.BURNING_HANDS],
    slots: 2,
  }),
  [CharacterClass.DRUID]: caster({
    ability: Ability.WISDOM,
    cantripsKnown: 2,
    cantrips: [Spell.STARRY_WISP, Spell.POISON_SPRAY, Spell.PRODUCE_FLAME],
    recommendedCantrips: [Spell.PRODUCE_FLAME, Spell.STARRY_WISP],
    prepared: [Spell.CURE_WOUNDS, Spell.THUNDERWAVE],
    slots: 2,
  }),
  [CharacterClass.RANGER]: caster({
    ability: Ability.WISDOM,
    cantripsKnown: 0,
    cantrips: [],
    prepared: [Spell.CURE_WOUNDS, Spell.ENSNARING_STRIKE],
    alwaysPrepared: [Spell.HUNTERS_MARK],
    slots: 2,
  }),
});

export const FAVORED_ENEMY_CASTS = 2;

const SPELLCASTING_FOCUSES = Object.freeze([Item.ARCANE_STAFF, Item.DRUIDIC_STAFF]);

export function isSpellcastingFocus(item) {
  return SPELLCASTING_FOCUSES.includes(item);
}
export const ARCANE_RECOVERY_SLOTS = 1;

export function spellcastingOf(characterClass) {
  return CLASS_SPELLCASTING[characterClass] ?? null;
}

export function defaultCantrips(characterClass) {
  return [...(spellcastingOf(characterClass)?.recommendedCantrips ?? [])];
}

export function cantripsProblem(characterClass, cantrips) {
  const casting = spellcastingOf(characterClass);
  const chosen = Array.isArray(cantrips) ? cantrips : [];
  if (casting === null) return chosen.length === 0 ? null : 'Esta classe não conhece truques.';
  if (new Set(chosen).size !== chosen.length) return 'Escolha truques diferentes.';
  if (!chosen.every((id) => casting.cantrips.includes(id))) return 'Truque fora da lista da classe.';
  if (chosen.length !== casting.cantripsKnown) return `Escolha ${casting.cantripsKnown} truques.`;
  return null;
}

export function castableSpells(character) {
  const casting = spellcastingOf(character.characterClass);
  if (casting === null) return [];
  return [...character.cantrips, ...casting.alwaysPrepared, ...casting.prepared];
}

export const SpellSource = Object.freeze({
  CLASS: 'class',
  SPECIES: 'species',
});

export function spellbook(character) {
  const classSpells = castableSpells(character);
  const speciesSpells = (resolveSpeciesTraits(character.species, character.lineage)?.cantrips ?? []).filter((id) => !classSpells.includes(id));
  return [
    ...classSpells.map((id) => Object.freeze({ id, source: SpellSource.CLASS })),
    ...speciesSpells.map((id) => Object.freeze({ id, source: SpellSource.SPECIES })),
  ];
}

export function spellStats(stats, characterClass) {
  const casting = spellcastingOf(characterClass);
  return casting === null ? null : statsFor(stats, casting.ability);
}

export function speciesSpellStats(stats, ability) {
  return ability === null || ability === undefined ? null : statsFor(stats, ability);
}

function statsFor(stats, ability) {
  const modifier = stats.modifiers[ability];
  return Object.freeze({
    ability,
    modifier,
    attackBonus: modifier + stats.proficiencyBonus,
    saveDC: 8 + modifier + stats.proficiencyBonus,
    luck: stats.luck,
  });
}
