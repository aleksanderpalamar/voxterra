import { BACKGROUNDS } from '../character/backgrounds.js';
import { MAX_NAME_LENGTH, createCharacter } from '../character/character.js';
import { withBackground, withClass, withLineage, withSpecies } from '../character/characterDraft.js';
import { deriveStats } from '../character/characterStats.js';
import { CLASSES } from '../character/classes.js';
import { CreatorStep } from '../character/creatorFlow.js';
import { ORIGIN_FEATS } from '../character/feats.js';
import { SKILLS } from '../character/skills.js';
import { SPECIES, resolveSpeciesTraits } from '../character/species.js';
import { allowedFeats, allowedSkills } from '../character/speciesChoices.js';
import { renderAbilityStep } from './abilityStepView.js';
import { renderAppearanceStep } from './appearanceStepView.js';
import { renderSpellStep } from './spellStepView.js';
import { ABILITY_LABELS, abilityList, formatModifier, originName, speciesSummary } from './characterLabels.js';
import { choiceGroup, element, selectField } from './elements.js';
import { findOption, paletteFor } from '../appearance/palettes.js';
import { SPELLS } from '../magic/spells.js';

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
    onSelect: (id) => handlers.change((current) => withLineage(current, id)),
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

function backgroundDetail(background) {
  const skills = background.skills.map((skill) => SKILLS[skill].name).join(', ');
  return `Atributos ${abilityList(background.abilities)} · Talento ${ORIGIN_FEATS[background.feat].name} · Perícias ${skills}`;
}

function skillChoiceField(document, draft, handlers) {
  const skills = allowedSkills(draft.species, draft.background);
  if (skills.length === 0) return [];
  return [element(document, 'label', { className: 'species-choice', text: `Perícia da espécie ${SPECIES[draft.species].name} ` }, [
    selectField(document, {
      label: 'Perícia da espécie',
      focusKey: 'species-skill',
      value: draft.skillChoice,
      options: skills.map((skill) => ({ value: skill, label: SKILLS[skill].name })),
      onChange: (value) => handlers.change((current) => ({ ...current, skillChoice: value })),
    }),
  ])];
}

function featChoiceGroup(document, draft, handlers) {
  const feats = allowedFeats(draft.species, draft.background);
  if (feats.length === 0) return [];
  return [choiceGroup(document, {
    legend: 'Talento de origem da espécie (Versatile)',
    options: feats.map((feat) => ({ id: feat, title: ORIGIN_FEATS[feat].name })),
    selected: draft.featChoice,
    onSelect: (id) => handlers.change((current) => ({ ...current, featChoice: id })),
  })];
}

function renderBackground(document, draft, handlers) {
  return [
    choiceGroup(document, {
      legend: 'Antecedente',
      options: Object.values(BACKGROUNDS).map((background) => ({
        id: background.id,
        title: background.name,
        detail: backgroundDetail(background),
      })),
      selected: draft.background,
      onSelect: (id) => handlers.change((current) => withBackground(current, id)),
    }),
    ...skillChoiceField(document, draft, handlers),
    ...featChoiceGroup(document, draft, handlers),
  ];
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

function appearanceSummary({ species, lineage, appearance }) {
  const palette = paletteFor(species, lineage);
  const skin = findOption(palette.skin, appearance.skinTone).name;
  const hair = findOption(palette.hair, appearance.hairColor).name;
  return `Pele ${skin} · Cabelo ${hair}`;
}

function renderReview(document, draft) {
  const result = createCharacter(draft);
  if (!result.ok) return [element(document, 'p', { text: result.problems.join(' ') })];
  const { character } = result;
  const stats = deriveStats(character);
  const characterClass = CLASSES[character.characterClass];
  const subclass = characterClass.subclasses.find(({ id }) => id === character.subclass);
  const abilities = Object.entries(ABILITY_LABELS).map(([ability, label]) =>
    `${label.short} ${character.abilityScores[ability]} (${formatModifier(stats.modifiers[ability])})`);
  return [element(document, 'dl', { className: 'creator-summary' }, [
    summaryRow(document, 'Nome', character.name),
    summaryRow(document, 'Espécie', originName(character.species, character.lineage)),
    summaryRow(document, 'Classe', `${characterClass.name} · ${subclass.name} · nível ${character.level}`),
    summaryRow(document, 'Antecedente', BACKGROUNDS[character.background].name),
    summaryRow(document, 'Aparência', appearanceSummary(character)),
    summaryRow(document, 'Truques', character.cantrips.map((id) => SPELLS[id].name).join(', ') || '—'),
    summaryRow(document, 'Atributos', abilities.join(' · ')),
    summaryRow(document, 'Combate', `PV ${stats.hitPoints} · CA ${stats.armorClass} · Iniciativa ${formatModifier(stats.initiative)} · Proficiência ${formatModifier(stats.proficiencyBonus)}`),
    summaryRow(document, 'Movimento', speciesSummary(stats)),
    summaryRow(document, 'Perícias', stats.skills.map(({ skill, bonus }) => `${SKILLS[skill].name} ${formatModifier(bonus)}`).join(', ')),
    summaryRow(document, 'Talentos', stats.feats.map((feat) => ORIGIN_FEATS[feat].name).join(', ')),
  ])];
}

export const STEP_RENDERERS = Object.freeze({
  [CreatorStep.SPECIES]: renderSpecies,
  [CreatorStep.CLASS]: renderClass,
  [CreatorStep.BACKGROUND]: renderBackground,
  [CreatorStep.ABILITIES]: renderAbilityStep,
  [CreatorStep.SPELLS]: renderSpellStep,
  [CreatorStep.APPEARANCE]: renderAppearanceStep,
  [CreatorStep.NAME]: renderName,
  [CreatorStep.REVIEW]: renderReview,
});
