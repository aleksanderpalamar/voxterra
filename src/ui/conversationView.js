import { InfluenceApproach } from '../social/influence.js';
import { APPROACH_TEXT } from './conversationTexts.js';

function element(document, tag, className, text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export class ConversationView {
  constructor({ document, root, panel, createIcon }) {
    this.document = document;
    this.root = root;
    this.panel = panel;
    this.createIcon = createIcon;
    this.handlers = null;
  }

  show(handlers) {
    this.handlers = handlers;
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
    this.handlers = null;
  }

  button(text, onClick, enabled = true) {
    const node = element(this.document, 'button', 'conversation-button', text);
    node.type = 'button';
    node.disabled = !enabled;
    node.addEventListener('click', onClick);
    return node;
  }

  render(model) {
    this.panel.replaceChildren(
      this.header(model),
      this.talkSection(model),
      this.logSection(model.log),
      this.listSection('Compre', model.wares, (entry) => this.button('Comprar', () => this.handlers.buy(entry.item), entry.affordable)),
      this.listSection('Venda', model.sellables, (entry) => this.button('Vender', () => this.handlers.sell(entry.item))),
      this.serviceSection(model.services),
      this.button('Despedir-se (E)', () => this.handlers.leave()),
    );
  }

  header(model) {
    const header = element(this.document, 'header', 'conversation-header');
    const attitude = element(this.document, 'span', `conversation-attitude attitude-${model.attitudeKey}`, model.attitude);
    const purse = element(this.document, 'span', 'conversation-purse', `Bolsa: ${model.purse}${model.discounted ? ' · desconto ativo' : ''}`);
    header.append(element(this.document, 'h2', 'conversation-name', model.name), element(this.document, 'p', 'conversation-detail', model.detail), attitude, purse);
    return header;
  }

  talkSection(model) {
    const section = element(this.document, 'section', 'conversation-section');
    section.append(element(this.document, 'h3', '', 'Conversar'));
    const row = element(this.document, 'div', 'conversation-row');
    row.append(this.button('Pedir notícias', () => this.handlers.news()), this.button('Ler intenções (Insight)', () => this.handlers.insight()));
    const discount = element(this.document, 'div', 'conversation-row');
    discount.append(element(this.document, 'span', 'conversation-label', 'Pedir desconto:'));
    Object.values(InfluenceApproach).forEach((approach) => discount.append(this.button(APPROACH_TEXT[approach], () => this.handlers.discount(approach), !model.discounted)));
    section.append(row, discount);
    if (model.statecraft !== null) section.append(this.statecraftRow(model.statecraft));
    return section;
  }

  statecraftRow({ mediation, intrigue }) {
    const row = element(this.document, 'div', 'conversation-row');
    row.append(element(this.document, 'span', 'conversation-label', 'Diplomacia:'));
    row.append(this.button(mediation === null ? 'Mediar (sem conflito)' : `Mediar com ${mediation}`, () => this.handlers.mediate(), mediation !== null));
    row.append(this.button(intrigue === null ? 'Intriga (ninguém)' : `Intriga contra ${intrigue}`, () => this.handlers.intrigue(), intrigue !== null));
    return row;
  }

  listSection(title, entries, action) {
    const section = element(this.document, 'section', 'conversation-section');
    if (entries.length === 0) return section;
    section.append(element(this.document, 'h3', '', title));
    entries.forEach((entry) => {
      const row = element(this.document, 'div', 'conversation-offer');
      const icon = this.createIcon(entry.item);
      icon.classList.add('conversation-icon');
      const label = entry.count > 1 ? `${entry.count} ${entry.name}` : entry.name;
      const owned = entry.owned === undefined ? '' : ` (você tem ${entry.owned})`;
      row.append(icon, element(this.document, 'span', 'conversation-item', `${label}${owned}`), element(this.document, 'span', 'conversation-price', entry.priceText), action(entry));
      section.append(row);
    });
    return section;
  }

  serviceSection(services) {
    const section = element(this.document, 'section', 'conversation-section');
    if (services.length === 0) return section;
    section.append(element(this.document, 'h3', '', 'Serviços'));
    services.forEach((service) => {
      const row = element(this.document, 'div', 'conversation-offer');
      row.append(element(this.document, 'span', 'conversation-item', service.name), element(this.document, 'span', 'conversation-price', service.priceText), this.button('Contratar', () => this.handlers.hire(service.id), service.affordable));
      section.append(row);
    });
    return section;
  }

  logSection(log) {
    const section = element(this.document, 'section', 'conversation-log');
    log.forEach((line) => section.append(element(this.document, 'p', '', line)));
    return section;
  }
}
