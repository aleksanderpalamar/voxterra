import { SocialActions } from '../social/socialActions.js';
import { SocialMemory } from '../social/socialMemory.js';
import { TradeDesk } from '../trade/tradeDesk.js';
import { ConversationView } from '../ui/conversationView.js';
import { FactionsView } from '../ui/factionsView.js';
import { Statecraft } from '../society/statecraft.js';
import { PLAYER_SUBJECT, TownSession, isLodgedAt } from './townSession.js';

export function createSocialMemory({ saved, autosave }) {
  const memory = SocialMemory.fromJSON(saved?.social ?? null);
  autosave.setSocialSource(() => memory.toJSON());
  return memory;
}

export function lodgingShelter(town) {
  return (position) => isLodgedAt(town, position);
}

export function createTownSession({ memory, clock, builder, characterSession, inventory, player, document, requireElement, createIcon, roll }) {
  const social = new SocialActions({ memory, roll, subject: PLAYER_SUBJECT });
  return new TownSession({
    memory,
    social,
    statecraft: new Statecraft({ diplomacy: memory.diplomacy, seed: builder.atlas.seed, atlas: builder.atlas, social }),
    desk: new TradeDesk({ goods: inventory, serviceUses: memory.serviceUses }),
    clock,
    characterSession,
    inventory,
    player,
    builder,
    roll,
    view: new ConversationView({ document, root: requireElement('conversation-screen'), panel: requireElement('conversation-panel'), createIcon }),
    factionsView: new FactionsView({ document, root: requireElement('factions-screen'), panel: requireElement('factions-panel') }),
  });
}
