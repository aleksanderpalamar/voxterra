import { buysItem, waresOf } from './catalogs.js';
import { Delivery, commit, deliver, deliveryRefusal, trialOf } from './delivery.js';
import { buyPrice, sellPrice, servicePrice } from './haggling.js';
import { PaymentOutcome, pay, receive } from './purse.js';
import { SERVICES } from './services.js';

export const TradeOutcome = Object.freeze({
  DONE: 'done',
  SHORT: 'short',
  NO_ROOM: 'no-room',
  TOO_HEAVY: 'too-heavy',
  NOT_OFFERED: 'not-offered',
  NOT_WANTED: 'not-wanted',
  WORTHLESS: 'worthless',
  NOTHING_TO_SELL: 'nothing-to-sell',
  SOLD_OUT: 'sold-out',
  ALREADY_EQUIPPED: 'already-equipped',
});

const PAYMENT_OUTCOMES = Object.freeze({
  [PaymentOutcome.DONE]: TradeOutcome.DONE,
  [PaymentOutcome.SHORT]: TradeOutcome.SHORT,
  [PaymentOutcome.NO_ROOM]: TradeOutcome.NO_ROOM,
});

const DELIVERY_OUTCOMES = Object.freeze({
  [Delivery.DONE]: TradeOutcome.DONE,
  [Delivery.NO_ROOM]: TradeOutcome.NO_ROOM,
  [Delivery.TOO_HEAVY]: TradeOutcome.TOO_HEAVY,
  [Delivery.ALREADY_EQUIPPED]: TradeOutcome.ALREADY_EQUIPPED,
});

function purchase(inventory, item, count, price) {
  const trial = trialOf(inventory);
  const paid = PAYMENT_OUTCOMES[pay(trial, price)];
  if (paid !== TradeOutcome.DONE) return paid;
  const delivered = DELIVERY_OUTCOMES[deliver(trial, item, count)];
  if (delivered !== TradeOutcome.DONE) return delivered;
  commit(inventory, trial);
  return TradeOutcome.DONE;
}

function deal(outcome, price = 0) {
  return Object.freeze({ outcome, price });
}

export class TradeDesk {
  constructor({ goods, serviceUses }) {
    this.goods = goods;
    this.serviceUses = serviceUses;
  }

  buy(npc, item, count, terms) {
    if (!waresOf(npc.profession).includes(item)) return deal(TradeOutcome.NOT_OFFERED);
    const price = buyPrice(item, count, terms);
    return this.goods.transact(({ inventory, strength }) => {
      const refusal = deliveryRefusal(inventory, item, count, strength);
      if (refusal !== null) return deal(DELIVERY_OUTCOMES[refusal], price);
      return deal(purchase(inventory, item, count, price), price);
    });
  }

  sell(npc, item, count, terms) {
    if (!buysItem(npc.profession, item)) return deal(TradeOutcome.NOT_WANTED);
    const price = sellPrice(item, count, terms);
    if (price === 0) return deal(TradeOutcome.WORTHLESS);
    return this.goods.transact(({ inventory }) => {
      if (inventory.count(item) < count) return deal(TradeOutcome.NOTHING_TO_SELL, price);
      inventory.remove(item, count);
      const received = PAYMENT_OUTCOMES[receive(inventory, price)];
      if (received !== TradeOutcome.DONE) inventory.add(item, count);
      return deal(received, price);
    });
  }

  hire(npc, serviceId, terms, day) {
    const service = SERVICES[serviceId];
    if (service.provider !== npc.profession) return deal(TradeOutcome.NOT_OFFERED);
    if (this.serviceUses.count(npc.id, serviceId, day) >= service.usesPerDay) return deal(TradeOutcome.SOLD_OUT);
    const price = servicePrice(service.cost, terms);
    const paid = this.goods.transact(({ inventory }) => PAYMENT_OUTCOMES[pay(inventory, price)]);
    if (paid !== TradeOutcome.DONE) return deal(paid, price);
    this.serviceUses.record(npc.id, serviceId, day);
    return deal(TradeOutcome.DONE, price);
  }
}
