function element(document, tag, className, text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export class FactionsView {
  constructor({ document, root, panel }) {
    this.document = document;
    this.root = root;
    this.panel = panel;
  }

  show() {
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
  }

  render(model) {
    const make = (tag, className, text) => element(this.document, tag, className, text);
    const title = make('h2', 'creator-title', 'Facções');
    const factions = make('section', 'factions-section');
    factions.append(make('h3', '', 'Facções conhecidas'));
    if (model.factions.length === 0) factions.append(make('p', 'factions-empty', 'Nenhuma facção por perto.'));
    model.factions.forEach((faction) => {
      const row = make('div', 'factions-row');
      row.append(make('strong', '', faction.name), make('span', 'factions-standing', `Sua reputação: ${faction.standing} (${faction.attitude})`), make('span', 'factions-detail', faction.detail));
      factions.append(row);
    });
    const relations = make('section', 'factions-section');
    relations.append(make('h3', '', 'Relações'));
    model.relations.forEach((relation) => {
      const row = make('div', 'factions-relation');
      row.append(make('span', '', relation.pair), make('span', `factions-state state-${relation.stateKey}`, `${relation.state} (${relation.score})`));
      relations.append(row);
    });
    const chronicle = make('section', 'factions-section factions-chronicle');
    chronicle.append(make('h3', '', 'Crônica'));
    if (model.chronicle.length === 0) chronicle.append(make('p', 'factions-empty', 'Nada aconteceu ainda.'));
    model.chronicle.forEach((line) => chronicle.append(make('p', '', line)));
    const help = make('p', 'inventory-help', 'P volta ao jogo · Esc menu');
    this.panel.replaceChildren(title, factions, relations, chronicle, help);
  }
}
