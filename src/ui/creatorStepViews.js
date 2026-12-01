import { BACKGROUNDS } from '../character/backgrounds.js';
import { MAX_NAME_LENGTH, createCharacter } from '../character/character.js';
import { withBackground, withClass, withSpecies } from '../character/characterDraft.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { CreatorStep } from '../character/creatorFlow.js';
import { SPECIES, resolveSpeciesTraits } from '../character/species.js';
import { renderAbilityStep } from './abilityStepView.js';
import { ABILITY_LABELS, abilityList, formatModifier, speciesSummary } from './characterLabels.js';
import { choiceGroup, element } from './elements.js';

function speciesOption(species) {
  const lineage = Object.keys(species.lineages)[0] ?? null;
  return { id: species.id, title: species.name, detail: speciesSummary(resolveSpeciesTraits(species.id, lineage)) };
}

function renderSpecies(document, draft, handlers) {
  const groups = [choiceGroup(document, {
    legend: 'Espécie',
    options: Object.values(SPECIES).map(speciesOption),
    selected: draft.species,
    onSelect: (id) => handlers.change((current) => withSpecies(current, id)),
  })];
  const lineages = Object.values(SPECIES[draft.species].lineages);
  if (lineages.length === 0) return groups;
  return [...groups, choiceGroup(document, {
    legend: 'Linhagem',
    options: lineages.map((lineage) => ({
      id: lineage.id,
      title: lineage.name,
      detail: speciesSummary(resolveSpeciesTraits(draft.species, lineage.id)),
    })),
    selected: draft.lineage,
    onSelect: (id) => handlers.change((current) => ({ ...current, lineage: id })),
  })];
}

function renderClass(document, draft, handlers) {
  const characterClass = CLASSES[draft.characterClass];
  return [
    choiceGroup(document, {
      legend: 'Classe',
      options: Object.values(CLASSES).map((option) => ({
        id: option.id,
        title: option.name,
        detail: `Dado de vida d${option.hitDie} · Principal ${abilityList(option.primaryAbilities)} · Salvaguardas ${abilityList(option.savingThrows)}`,
      })),
      selected: draft.characterClass,
      onSelect: (id) => handlers.change((current) => withClass(current, id)),
    }),
    choiceGroup(document, {
      legend: 'Subclasse',
      options: characterClass.subclasses.map((subclass) => ({
        id: subclass.id,
        title: subclass.name,
        detail: `Seus poderes despertam no nível ${subclass.level}`,
      })),
      selected: draft.subclass,
      onSelect: (id) => handlers.change((current) => ({ ...current, subclass: id })),
    }),
  ];
}

function renderBackground(document, draft, handlers) {
  return [choiceGroup(document, {
    legend: 'Antecedente',
    options: Object.values(BACKGROUNDS).map((background) => ({
      id: background.id,
      title: background.name,
      detail: `Atributos ${abilityList(background.abilities)} · Talento ${background.feat} · Perícias ${background.skills.join(', ')}`,
    })),
    selected: draft.background,
    onSelect: (id) => handlers.change((current) => withBackground(current, id)),
  })];
}

function renderName(document, draft, handlers) {
  const input = element(document, 'input', {
    className: 'creator-name',
    attributes: { type: 'text', maxlength: String(MAX_NAME_LENGTH), placeholder: 'Nome do personagem', 'data-focus-key': 'name', autocomplete: 'off' },
    on: { input: (event) => handlers.change((current) => ({ ...current, name: event.target.value })) },
  });
  input.value = draft.name;
  return [input];
}

function summaryRow(document, label, value) {
  return element(document, 'div', { className: 'summary-row' }, [
    element(document, 'dt', { text: label }),
    element(document, 'dd', { text: value }),
  ]);
}

function renderReview(document, draft) {
  const result = createCharacter(draft);
  if (!result.ok) return [element(document, 'p', { text: result.problems.join(' ') })];
  const { character } = result;
  const stats = deriveStats(character);
  const species = SPECIES[character.species];
  const lineage = species.lineages[character.lineage];
  const characterClass = CLASSES[character.characterClass];
  const subclass = characterClass.subclasses.find(({ id }) => id === character.subclass);
  const abilities = Object.entries(ABILITY_LABELS).map(([ability, label]) =>
    `${label.short} ${character.abilityScores[ability]} (${formatModifier(stats.modifiers[ability])})`);
  return [element(document, 'dl', { className: 'creator-summary' }, [
    summaryRow(document, 'Nome', character.name),
    summaryRow(document, 'Espécie', lineage ? `${species.name} · ${lineage.name}` : species.name),
    summaryRow(document, 'Classe', `${characterClass.name} · ${subclass.name} · nível ${character.level}`),
    summaryRow(document, 'Antecedente', BACKGROUNDS[character.background].name),
    summaryRow(document, 'Atributos', abilities.join(' · ')),
    summaryRow(document, 'Combate', `PV ${stats.hitPoints} · CA ${stats.armorClass} · Iniciativa ${formatModifier(stats.initiative)} · Proficiência ${formatModifier(stats.proficiencyBonus)}`),
    summaryRow(document, 'Movimento', speciesSummary(stats)),
  ])];
}

export const STEP_RENDERERS = Object.freeze({
  [CreatorStep.SPECIES]: renderSpecies,
  [CreatorStep.CLASS]: renderClass,
  [CreatorStep.BACKGROUND]: renderBackground,
  [CreatorStep.ABILITIES]: renderAbilityStep,
  [CreatorStep.NAME]: renderName,
  [CreatorStep.REVIEW]: renderReview,
});
