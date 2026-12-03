import { SocialActions } from '../social/socialActions.js';
import { SocialMemory } from '../social/socialMemory.js';
import { TradeDesk } from '../trade/tradeDesk.js';
import { ConversationView } from '../ui/conversationView.js';
import { FactionsView } from '../ui/factionsView.js';
import { Statecraft } from '../society/statecraft.js';
import { PLAYER_SUBJECT, TownSession, isLodgedAt } from './townSession.js';
import { hasPrivateBed } from '../survival/restSites.js';
import { bedAccess } from '../survival/sleep.js';
import { SleepSession } from './sleepSession.js';

export function createSocialMemory({ saved, autosave }) {
  const memory = SocialMemory.fromJSON(saved?.social ?? null);
  autosave.setSocialSource(() => memory.toJSON());
  return memory;
}

export function restShelter({ memory, clock, builder, getBlock }) {
  const town = { memory, clock, builder };
  const insideSettlement = (position) => builder.isCleared(Math.floor(position.x), Math.floor(position.z), 0);
  return (position) => isLodgedAt(town, position) || hasPrivateBed(getBlock, insideSettlement, position);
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

export function createSleepSession({ memory, clock, builder, world, characterSession, inventory, residents }) {
  const town = { memory, clock, builder };
  const insideSettlement = (position) => builder.isCleared(Math.floor(position.x), Math.floor(position.z), 0);
  return new SleepSession({
    characterSession,
    clock,
    world,
    accessAt: (position) => bedAccess({ insideSettlement: insideSettlement(position), lodged: isLodgedAt(town, position) }),
    onNotice: (notice) => inventory.onNotice(notice),
    onWake: (hour) => residents.relocate(hour),
  });
}
