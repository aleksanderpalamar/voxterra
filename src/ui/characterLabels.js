import { Ability } from '../character/abilities.js';
import { AbilityMethod } from '../character/abilityGeneration.js';
import { IncreaseMode } from '../character/abilityIncrease.js';
import { CreatorStep } from '../character/creatorFlow.js';
import { SPECIES } from '../character/species.js';

export const ABILITY_LABELS = Object.freeze({
  [Ability.STRENGTH]: { short: 'FOR', name: 'Força' },
  [Ability.DEXTERITY]: { short: 'DES', name: 'Destreza' },
  [Ability.CONSTITUTION]: { short: 'CON', name: 'Constituição' },
  [Ability.INTELLIGENCE]: { short: 'INT', name: 'Inteligência' },
  [Ability.WISDOM]: { short: 'SAB', name: 'Sabedoria' },
  [Ability.CHARISMA]: { short: 'CAR', name: 'Carisma' },
});

export const STEP_TITLES = Object.freeze({
  [CreatorStep.SPECIES]: 'Escolha sua espécie',
  [CreatorStep.CLASS]: 'Escolha sua classe',
  [CreatorStep.BACKGROUND]: 'Escolha seu antecedente',
  [CreatorStep.ABILITIES]: 'Defina seus atributos',
  [CreatorStep.SPELLS]: 'Escolha suas magias',
  [CreatorStep.APPEARANCE]: 'Escolha sua aparência',
  [CreatorStep.NAME]: 'Dê um nome ao personagem',
  [CreatorStep.REVIEW]: 'Revise sua ficha',
});

export const METHOD_OPTIONS = Object.freeze([
  { id: AbilityMethod.STANDARD_ARRAY, title: 'Standard array', detail: '15, 14, 13, 12, 10, 8' },
  { id: AbilityMethod.POINT_BUY, title: 'Point buy', detail: '27 pontos, valores de 8 a 15' },
  { id: AbilityMethod.RANDOM, title: 'Rolagem 4d6', detail: 'Descarta o menor dado' },
]);

export const INCREASE_OPTIONS = Object.freeze([
  { id: IncreaseMode.SPLIT, title: '+2 / +1', detail: 'Duas habilidades do antecedente' },
  { id: IncreaseMode.SPREAD, title: '+1 / +1 / +1', detail: 'As três habilidades do antecedente' },
]);

export function abilityList(abilities) {
  return abilities.map((ability) => ABILITY_LABELS[ability].short).join(', ');
}

export function formatModifier(value) {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return '0';
}

export function formatDistance(feet) {
  return `${feet} pés`;
}

export function speciesSummary({ speed, darkvision }) {
  const vision = darkvision > 0 ? `Visão no escuro ${formatDistance(darkvision)}` : 'Sem visão no escuro';
  return `Deslocamento ${formatDistance(speed)} · ${vision}`;
}

export function originName(speciesId, lineageId) {
  const species = SPECIES[speciesId];
  const lineage = species.lineages[lineageId];
  return lineage ? `${species.name} · ${lineage.name}` : species.name;
}
