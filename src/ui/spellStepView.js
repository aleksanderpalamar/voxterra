import { withCantripToggled } from '../character/characterDraft.js';
import { CLASSES } from '../character/classes.js';
import { spellcastingOf } from '../magic/spellcasting.js';
import { SPELLS } from '../magic/spells.js';
import { ABILITY_LABELS } from './characterLabels.js';
import { element } from './elements.js';
import { spellLevelLabel, spellSummary } from './spellLabels.js';

function spellCard(document, spellId, { pressed, onClick }) {
  const attributes = { type: 'button', 'data-focus-key': `Magia:${spellId}` };
  if (pressed !== undefined) attributes['aria-pressed'] = String(pressed);
  return element(document, 'button', { className: 'choice-card', attributes, on: onClick ? { click: onClick } : {} }, [
    element(document, 'span', { className: 'choice-title', text: `${SPELLS[spellId].name} · ${spellLevelLabel(SPELLS[spellId])}` }),
    element(document, 'span', { className: 'choice-detail', text: spellSummary(spellId) }),
  ]);
}

function group(document, legend, cards) {
  return element(document, 'fieldset', { className: 'choice-group' }, [
    element(document, 'legend', { text: legend }),
    element(document, 'div', { className: 'choice-grid' }, cards),
  ]);
}

function cantripGroup(document, draft, casting, handlers) {
  const cards = casting.cantrips.map((id) => spellCard(document, id, {
    pressed: draft.cantrips.includes(id),
    onClick: () => handlers.change((current) => withCantripToggled(current, id)),
  }));
  return group(document, `Truques (escolha ${casting.cantripsKnown}, ${draft.cantrips.length} marcados)`, cards);
}

export function renderSpellStep(document, draft, handlers) {
  const casting = spellcastingOf(draft.characterClass);
  const className = CLASSES[draft.characterClass].name;
  if (casting === null) return [element(document, 'p', { className: 'creator-note', text: `${className} não conjura magias no nível 1. Siga para a próxima etapa.` })];
  const intro = element(document, 'p', {
    className: 'creator-note',
    text: `${className} conjura com ${ABILITY_LABELS[casting.ability].name} e tem ${casting.slots} espaços de magia de nível 1, que voltam no descanso longo.`,
  });
  const prepared = [...casting.alwaysPrepared, ...casting.prepared].map((id) => spellCard(document, id, {}));
  const groups = casting.cantripsKnown > 0 ? [cantripGroup(document, draft, casting, handlers)] : [];
  return [intro, ...groups, group(document, 'Magias preparadas de nível 1', prepared)];
}
