import { withLineage, withSpecies } from '../character/characterDraft.js';
import { SPECIES, Size, resolveSpeciesTraits } from '../character/species.js';
import { allowedSizes, allowedSpellAbilities } from '../character/speciesChoices.js';
import { SPELLS } from '../magic/spells.js';
import { ABILITY_LABELS, speciesSummary } from './characterLabels.js';
import { choiceGroup } from './elements.js';
import { DAMAGE_NAMES } from './spellLabels.js';

export const SIZE_NAMES = Object.freeze({
  [Size.SMALL]: 'Pequeno',
  [Size.MEDIUM]: 'Médio',
});

function traitNotes({ breathDamage, resistances, cantrips, utilitySpells }) {
  const notes = [];
  if (breathDamage !== null) notes.push(`Sopro de ${DAMAGE_NAMES[breathDamage]}`);
  if (resistances.length > 0) notes.push(`Resistência a ${resistances.map((type) => DAMAGE_NAMES[type]).join(', ')}`);
  const spells = [...cantrips.map((id) => SPELLS[id].name), ...utilitySpells];
  if (spells.length > 0) notes.push(spells.join(', '));
  return notes;
}

export function lineageDetail(speciesId, lineageId) {
  const traits = resolveSpeciesTraits(speciesId, lineageId);
  return [speciesSummary(traits), ...traitNotes(traits)].join(' · ');
}

function speciesOption(species) {
  const lineage = Object.keys(species.lineages)[0] ?? null;
  const sizes = species.sizes.map((size) => SIZE_NAMES[size]).join(' ou ');
  return { id: species.id, title: species.name, detail: `${sizes} · ${speciesSummary(resolveSpeciesTraits(species.id, lineage))}` };
}

function lineageGroup(document, draft, handlers) {
  const species = SPECIES[draft.species];
  const lineages = Object.values(species.lineages);
  if (lineages.length === 0) return [];
  return [choiceGroup(document, {
    legend: species.lineageLabel,
    options: lineages.map((lineage) => ({ id: lineage.id, title: lineage.name, detail: lineageDetail(draft.species, lineage.id) })),
    selected: draft.lineage,
    onSelect: (id) => handlers.change((current) => withLineage(current, id)),
  })];
}

function sizeGroup(document, draft, handlers) {
  const sizes = allowedSizes(draft.species);
  if (sizes.length < 2) return [];
  return [choiceGroup(document, {
    legend: 'Tamanho',
    options: sizes.map((size) => ({ id: size, title: SIZE_NAMES[size] })),
    selected: draft.size,
    onSelect: (id) => handlers.change((current) => ({ ...current, size: id })),
  })];
}

function spellAbilityGroup(document, draft, handlers) {
  const abilities = allowedSpellAbilities(draft.species);
  if (abilities.length === 0) return [];
  return [choiceGroup(document, {
    legend: 'Atributo de conjuração da espécie',
    options: abilities.map((ability) => ({ id: ability, title: ABILITY_LABELS[ability].name })),
    selected: draft.spellAbility,
    onSelect: (id) => handlers.change((current) => ({ ...current, spellAbility: id })),
  })];
}

export function renderSpecies(document, draft, handlers) {
  return [
    choiceGroup(document, {
      legend: 'Espécie',
      options: Object.values(SPECIES).map(speciesOption),
      selected: draft.species,
      onSelect: (id) => handlers.change((current) => withSpecies(current, id)),
    }),
    ...lineageGroup(document, draft, handlers),
    ...sizeGroup(document, draft, handlers),
    ...spellAbilityGroup(document, draft, handlers),
  ];
}
