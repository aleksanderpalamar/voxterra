import { ABILITIES, abilityModifier } from '../character/abilities.js';
import { AbilityMethod, POINT_BUY_BUDGET, STANDARD_ARRAY, pointBuyCost } from '../character/abilityGeneration.js';
import { IncreaseMode, applyAbilityIncreases } from '../character/abilityIncrease.js';
import { BACKGROUNDS } from '../character/backgrounds.js';
import {
  assignFromPool,
  increaseModeOf,
  withIncreaseMode,
  withPointBuyScore,
  withSplitIncrease,
} from '../character/characterDraft.js';
import { ABILITY_LABELS, INCREASE_OPTIONS, METHOD_OPTIONS, formatModifier } from './characterLabels.js';
import { choiceGroup, element, selectField } from './elements.js';

const POINT_BUY_SCORES = Object.freeze([8, 9, 10, 11, 12, 13, 14, 15]);

function poolOf(draft) {
  return draft.abilityMethod === AbilityMethod.RANDOM ? draft.abilityPool : STANDARD_ARRAY;
}

function baseControl(document, draft, ability, handlers) {
  const label = `${ABILITY_LABELS[ability].name}: valor base`;
  const focusKey = `base-${ability}`;
  if (draft.abilityMethod === AbilityMethod.POINT_BUY) {
    return selectField(document, {
      label,
      focusKey,
      value: draft.baseScores[ability],
      options: POINT_BUY_SCORES.map((score) => ({ value: score, label: String(score) })),
      onChange: (value) => handlers.change((current) => withPointBuyScore(current, ability, Number(value))),
    });
  }
  const values = [...new Set(poolOf(draft))].sort((a, b) => b - a);
  return selectField(document, {
    label,
    focusKey,
    value: draft.baseScores[ability],
    options: values.map((score) => ({ value: score, label: String(score) })),
    onChange: (value) => handlers.change((current) => assignFromPool(current, ability, Number(value))),
  });
}

function abilityRow(document, draft, ability, finalScores, handlers) {
  const bonus = draft.abilityIncreases[ability] ?? 0;
  return element(document, 'tr', {}, [
    element(document, 'th', { text: ABILITY_LABELS[ability].name, attributes: { scope: 'row' } }),
    element(document, 'td', {}, [baseControl(document, draft, ability, handlers)]),
    element(document, 'td', { text: bonus > 0 ? `+${bonus}` : '—' }),
    element(document, 'td', { className: 'ability-final', text: String(finalScores[ability]) }),
    element(document, 'td', { text: formatModifier(abilityModifier(finalScores[ability])) }),
  ]);
}

function abilityTable(document, draft, handlers) {
  const finalScores = applyAbilityIncreases(draft.baseScores, draft.abilityIncreases);
  const header = ['Habilidade', 'Base', 'Antecedente', 'Final', 'Mod.'].map((text) =>
    element(document, 'th', { text, attributes: { scope: 'col' } }));
  return element(document, 'table', { className: 'ability-table' }, [
    element(document, 'thead', {}, [element(document, 'tr', {}, header)]),
    element(document, 'tbody', {}, ABILITIES.map((ability) => abilityRow(document, draft, ability, finalScores, handlers))),
  ]);
}

function methodInfo(document, draft, handlers) {
  if (draft.abilityMethod === AbilityMethod.POINT_BUY) {
    const cost = pointBuyCost(draft.baseScores) ?? 0;
    return [element(document, 'p', { className: 'ability-info', text: `Pontos gastos: ${cost} de ${POINT_BUY_BUDGET}` })];
  }
  if (draft.abilityMethod !== AbilityMethod.RANDOM) return [];
  return [element(document, 'p', { className: 'ability-info' }, [
    `Valores rolados: ${draft.abilityPool.join(', ')} `,
    element(document, 'button', { className: 'secondary-button reroll-button', text: 'Rolar de novo', attributes: { type: 'button' }, on: { click: () => handlers.reroll() } }),
  ])];
}

function splitControls(document, draft, handlers) {
  const { abilities } = BACKGROUNDS[draft.background];
  const options = abilities.map((ability) => ({ value: ability, label: ABILITY_LABELS[ability].name }));
  const roleOf = (bonus) => Object.keys(draft.abilityIncreases).find((ability) => draft.abilityIncreases[ability] === bonus);
  const field = (role, bonus) => element(document, 'label', { className: 'increase-field', text: `+${bonus} em ` }, [
    selectField(document, {
      label: `Aumento de +${bonus}`,
      focusKey: `increase-${role}`,
      value: roleOf(bonus),
      options,
      onChange: (value) => handlers.change((current) => withSplitIncrease(current, role, value)),
    }),
  ]);
  return element(document, 'div', { className: 'increase-fields' }, [field('primary', 2), field('secondary', 1)]);
}

function increaseSection(document, draft, handlers) {
  const mode = increaseModeOf(draft);
  const group = choiceGroup(document, {
    legend: `Aumentos do antecedente ${BACKGROUNDS[draft.background].name}`,
    options: INCREASE_OPTIONS,
    selected: mode,
    onSelect: (id) => handlers.change((current) => withIncreaseMode(current, id)),
  });
  return mode === IncreaseMode.SPLIT ? [group, splitControls(document, draft, handlers)] : [group];
}

export function renderAbilityStep(document, draft, handlers) {
  return [
    choiceGroup(document, {
      legend: 'Método',
      options: METHOD_OPTIONS,
      selected: draft.abilityMethod,
      onSelect: (id) => handlers.method(id),
    }),
    ...methodInfo(document, draft, handlers),
    abilityTable(document, draft, handlers),
    ...increaseSection(document, draft, handlers),
  ];
}
