import { spellLevelLabel } from '../ui/spellLabels.js';

function slotsText({ slots, maxSlots }) {
  return `espaços ${'●'.repeat(slots)}${'○'.repeat(maxSlots - slots)}`;
}

export function describeSpellStatus(status) {
  if (status === null) return null;
  const selected = status.spell === null ? 'Flecha (arco)' : `${status.spell.name} (${spellLevelLabel(status.spell)})`;
  const parts = [selected, slotsText(status)];
  if (status.freeMarks > 0) parts.push(`Hunter’s Mark grátis ${status.freeMarks}`);
  if (status.primed !== null) parts.push(`${status.primed.name} pronto`);
  if (status.concentration !== null) parts.push(`concentrando: ${status.concentration.name}`);
  parts.push('Q troca · clique direito usa');
  return parts.join(' · ');
}

export class SpellStatusView {
  constructor(element) {
    this.element = element;
    this.element.hidden = true;
  }

  show(text) {
    this.element.hidden = text === null;
    if (text !== null) this.element.textContent = text;
  }
}
