import { ConversationOverlay } from './conversationOverlay.js';
import { purseValue } from '../trade/coins.js';
import { insideBounds } from '../trade/lodging.js';

export const PLAYER_SUBJECT = 'player';

export function isLodgedAt({ memory, clock, builder }, position) {
  const settlementId = memory.lodging.validAt(clock.totalHours);
  if (settlementId === null) return false;
  const settlement = builder.atlas.settlement(settlementId);
  return settlement !== null && insideBounds(builder.plan(settlement).bounds, position);
}

export class TownSession {
  constructor({ memory, social, desk, clock, characterSession, inventory, player, builder, view, roll }) {
    this.memory = memory;
    this.social = social;
    this.desk = desk;
    this.clock = clock;
    this.characterSession = characterSession;
    this.inventory = inventory;
    this.player = player;
    this.builder = builder;
    this.atlas = builder.atlas;
    this.view = view;
    this.roll = roll;
  }

  conversationWith(agent) {
    if (agent === null) return null;
    const settlement = this.atlas.settlement(agent.settlementId);
    if (settlement === null) return null;
    this.memory.prune(this.now(), this.day());
    return new ConversationOverlay({ agent, settlement, town: this, view: this.view });
  }

  now() {
    return this.clock.totalHours;
  }

  day() {
    return this.clock.day;
  }

  playerPosition() {
    return this.player.position;
  }

  stats() {
    return this.characterSession.stats;
  }

  terms(npc) {
    return { attitude: this.social.attitude(npc), favor: this.social.favor(npc, this.now()) };
  }

  purse() {
    return purseValue(this.inventory.inventory);
  }

  carried() {
    return this.inventory.inventory.items().map((item) => ({ item, count: this.inventory.count(item) }));
  }

  heal(amount) {
    return this.characterSession.heal(amount);
  }

  grantLodging(settlement) {
    this.memory.lodging.grant(settlement.id, this.now());
  }
}
