import { SocialActions } from '../social/socialActions.js';
import { SocialMemory } from '../social/socialMemory.js';
import { TradeDesk } from '../trade/tradeDesk.js';
import { ConversationView } from '../ui/conversationView.js';
import { FactionsView } from '../ui/factionsView.js';
import { Statecraft } from '../society/statecraft.js';
import { PLAYER_SUBJECT, TownSession } from './townSession.js';
import { SleepSession } from './sleepSession.js';
import { playerKinship } from './playerKinship.js';
import { KINSHIP_STANDING } from '../society/kinship.js';

export function createSocialMemory({ saved, autosave }) {
  const memory = SocialMemory.fromJSON(saved?.social ?? null);
  autosave.setSocialSource(() => memory.toJSON());
  return memory;
}

export function createTownSession({ memory, clock, builder, characterSession, inventory, player, document, requireElement, createIcon, roll }) {
  const kinship = playerKinship({ atlas: builder.atlas, characterSession });
  const social = new SocialActions({ memory, roll, subject: PLAYER_SUBJECT, bias: (subject, npc) => KINSHIP_STANDING[kinship(npc)] });
  return new TownSession({
    memory,
    kinship,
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

export function createSleepSession({ clock, world, bedRules, characterSession, inventory, residents }) {
  return new SleepSession({
    characterSession,
    clock,
    world,
    accessAt: (position) => bedRules.accessAt(position),
    onNotice: (notice) => inventory.onNotice(notice),
    onWake: (hour) => residents.relocate(hour),
  });
}
