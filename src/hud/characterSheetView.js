import { element } from '../ui/elements.js';

function abilityCard(document, ability) {
  return element(document, 'div', { className: 'sheet-ability', attributes: { title: ability.name } }, [
    element(document, 'span', { className: 'sheet-ability-label', text: ability.short }),
    element(document, 'span', { className: 'sheet-ability-modifier', text: ability.modifier }),
    element(document, 'span', { className: 'sheet-ability-score', text: String(ability.score) }),
    element(document, 'span', {
      className: ability.proficient ? 'sheet-save sheet-save-proficient' : 'sheet-save',
      text: `Salv. ${ability.save}`,
    }),
  ]);
}

function statList(document, className, rows) {
  return element(document, 'dl', { className }, rows.map(([label, value]) =>
    element(document, 'div', {}, [element(document, 'dt', { text: label }), element(document, 'dd', { text: value })])));
}

export class CharacterSheetView {
  constructor({ document, root }) {
    this.document = document;
    this.root = root;
  }

  setVisible(visible) {
    this.root.hidden = !visible;
  }

  render(sheet) {
    const document = this.document;
    this.root.replaceChildren(
      element(document, 'h2', { className: 'sheet-title', text: sheet.title }),
      element(document, 'p', { className: 'sheet-subtitle', text: sheet.subtitle }),
      element(document, 'div', { className: 'sheet-abilities' }, sheet.abilities.map((ability) => abilityCard(document, ability))),
      statList(document, 'sheet-stats', sheet.combat),
      statList(document, 'sheet-traits', sheet.traits),
      element(document, 'p', { className: 'sheet-hint', text: 'C fecha a ficha' }),
    );
  }
}
