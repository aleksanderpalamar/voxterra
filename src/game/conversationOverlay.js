import { KeyBinding } from '../input/keyBindings.js';
import { IntentReading } from '../social/insight.js';
import { CULTURES } from '../society/cultures.js';
import { Service, healingWordAmount } from '../trade/services.js';
import { TradeOutcome } from '../trade/tradeDesk.js';
import { compassOf } from '../hud/debugOverlay.js';
import { describeConversation, tradeBatch } from '../ui/conversationModel.js';
import { describePersonality } from '../ui/personalityText.js';
import { APPROACH_TEXT, DISCOUNT_TEXT, INSIGHT_TEXT, STATECRAFT_TEXT, TRADE_TEXT, checkText, contestText } from '../ui/conversationTexts.js';
import { ITEMS } from '../inventory/items.js';
import { formatCoins } from '../hud/coinText.js';
import { neighbourNews } from '../npc/news.js';
import { greetingFor } from '../ui/greetingTexts.js';
import { ScreenExit } from './screenOverlay.js';
import { Intervention } from '../society/statecraft.js';
import { Profession } from '../society/professions.js';
import { STATE_TEXT } from '../ui/diplomacyTexts.js';

const MAX_LOG = 6;

export class ConversationOverlay {
  constructor({ agent, settlement, town, view }) {
    this.agent = agent;
    this.npc = agent.npc;
    this.settlement = settlement;
    this.town = town;
    this.view = view;
    this.log = [];
    this.exit = () => {};
  }

  open(exit) {
    this.exit = exit;
    this.agent.engage(this.town.playerPosition());
    this.view.show({
      news: () => this.askNews(),
      discount: (approach) => this.askDiscount(approach),
      insight: () => this.readIntentions(),
      buy: (item) => this.buy(item),
      sell: (item) => this.sell(item),
      hire: (service) => this.hire(service),
      mediate: () => this.intervene(Intervention.MEDIATION),
      intrigue: () => this.intervene(Intervention.INTRIGUE),
      leave: () => this.exit(ScreenExit.TO_GAME),
    });
    this.log = [greetingFor(this.npc, this.settlement.name, this.town.kinship(this.npc))];
    this.render();
  }

  close() {
    this.agent.release();
    this.view.hide();
  }

  key(code) {
    if (code === KeyBinding.ESCAPE) return ScreenExit.TO_MENU;
    if (code === KeyBinding.TALK) return ScreenExit.TO_GAME;
    return ScreenExit.STAY;
  }

  say(text) {
    this.log = [...this.log, text].slice(-MAX_LOG);
    this.render();
  }

  render() {
    const terms = this.town.terms(this.npc);
    this.view.render(describeConversation({
      npc: this.npc, settlement: this.settlement, terms, purse: this.town.purse(), carried: this.town.carried(), log: this.log, statecraft: this.statecraftTargets(),
      thief: this.town.memory.thefts.isThiefIn(this.settlement.id),
    }));
  }

  statecraftTargets() {
    if (this.npc.profession !== Profession.LEADER) return null;
    const factionId = this.npc.affiliation.factionId;
    const name = (target) => target?.faction.name ?? null;
    return { mediation: name(this.town.statecraft.mediationTarget(factionId)), intrigue: name(this.town.statecraft.intrigueTarget(factionId)) };
  }

  intervene(intervention) {
    const outcome = this.town.statecraft.intervene(intervention, this.npc, this.town.stats(), this.town.now(), this.town.day());
    if (outcome === null) return;
    const label = intervention === Intervention.MEDIATION ? `Mediar com ${outcome.target.name}` : `Intriga contra ${outcome.target.name}`;
    const change = outcome.change === null ? '' : ` Relação: ${STATE_TEXT[outcome.change.to]} (${outcome.change.score}).`;
    this.say(`${label}: ${STATECRAFT_TEXT[outcome.result.outcome]}${change}${checkText(outcome.result.check)}`);
  }

  askNews() {
    const news = neighbourNews(this.town.atlas, this.settlement);
    if (news === null) {
      this.say('“Não sei de nenhum outro povoado por perto.”');
      return;
    }
    const { settlement, dx, dz, distance } = news;
    this.town.social.askNews(this.npc, this.town.stats(), this.town.now());
    this.say(`“${settlement.name}, do povo ${CULTURES[settlement.culture].name}, fica a uns ${distance} m ao ${compassOf(dx, dz)}.${this.relationNews(settlement)}”`);
  }

  relationNews(settlement) {
    const ours = this.npc.affiliation.factionId;
    const { relations } = this.town.memory.diplomacy;
    if (ours === settlement.factionId || !relations.has(ours, settlement.factionId)) return '';
    return ` Entre nós e eles: ${STATE_TEXT[relations.between(ours, settlement.factionId).state].toLowerCase()}.`;
  }

  askDiscount(approach) {
    const result = this.town.social.askDiscount(this.npc, this.town.stats(), approach, this.town.now());
    this.say(`${APPROACH_TEXT[approach]}: ${DISCOUNT_TEXT[result.outcome]}${checkText(result.check)}`);
  }

  readIntentions() {
    const result = this.town.social.readIntentions(this.npc, this.town.stats(), this.town.now());
    const text = result.reading === IntentReading.REVEALED ? describePersonality(this.npc.personality) : INSIGHT_TEXT[result.reading];
    this.say(`${text}${contestText(result.contest)}`);
  }

  buy(item) {
    const result = this.town.desk.buy(this.npc, item, tradeBatch(item), this.town.terms(this.npc));
    this.report(result, `Comprou ${this.batchName(item)} por ${formatCoins(result.price)}.`);
  }

  sell(item) {
    const result = this.town.desk.sell(this.npc, item, tradeBatch(item), this.town.terms(this.npc));
    this.report(result, `Vendeu ${this.batchName(item)} por ${formatCoins(result.price)}.`);
  }

  hire(serviceId) {
    const result = this.town.desk.hire(this.npc, serviceId, this.town.terms(this.npc), this.town.day());
    if (result.outcome !== TradeOutcome.DONE) {
      this.say(TRADE_TEXT[result.outcome]);
      return;
    }
    this.say(this.performService(serviceId, result.price));
  }

  performService(serviceId, price) {
    if (serviceId === Service.HEALING_WORD) {
      const healed = this.town.heal(healingWordAmount(this.town.roll));
      return `Healing Word por ${formatCoins(price)}: você recupera ${healed} PV.`;
    }
    this.town.grantLodging(this.settlement);
    return `Hospedagem por ${formatCoins(price)}: até amanhã você pode fazer o descanso longo (X) dentro de ${this.settlement.name}.`;
  }

  report(result, success) {
    this.say(result.outcome === TradeOutcome.DONE ? success : TRADE_TEXT[result.outcome]);
  }

  batchName(item) {
    const count = tradeBatch(item);
    return count === 1 ? ITEMS[item].name : `${count} ${ITEMS[item].name}`;
  }
}
