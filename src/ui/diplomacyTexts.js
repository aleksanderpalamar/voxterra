import { DiplomaticState } from '../social/diplomacy.js';
import { DiplomaticEvent } from '../social/factionRelations.js';
import { FactionKind } from '../society/factions.js';
import { TIME_PASSING } from '../society/worldDiplomacy.js';

export const STATE_TEXT = Object.freeze({
  [DiplomaticState.ALLIANCE]: 'Aliança',
  [DiplomaticState.FRIENDSHIP]: 'Amizade',
  [DiplomaticState.NEUTRALITY]: 'Neutralidade',
  [DiplomaticState.DISTRUST]: 'Desconfiança',
  [DiplomaticState.RIVALRY]: 'Rivalidade',
  [DiplomaticState.HOSTILITY]: 'Hostilidade',
  [DiplomaticState.WAR]: 'Guerra',
});

export const EVENT_TEXT = Object.freeze({
  [DiplomaticEvent.TRADE]: 'acordo comercial',
  [DiplomaticEvent.RESOURCE_SCARCITY]: 'escassez de recursos',
  [DiplomaticEvent.TERRITORIAL_DISPUTE]: 'disputa territorial',
  [DiplomaticEvent.PLAYER_MEDIATION]: 'sua mediação',
  [DiplomaticEvent.PLAYER_PROVOCATION]: 'sua intriga',
  [TIME_PASSING]: 'o tempo passou',
});

export const KIND_TEXT = Object.freeze({
  [FactionKind.KINGDOM]: 'Reino',
  [FactionKind.CLAN]: 'Clã',
  [FactionKind.TRIBE]: 'Tribo',
  [FactionKind.GUILD]: 'Guilda',
  [FactionKind.COMMUNITY]: 'Comunidade',
});

export function chronicleText(entry, nameOf) {
  const pair = `${nameOf(entry.first)} e ${nameOf(entry.second)}`;
  const change = entry.from === entry.to ? STATE_TEXT[entry.to] : `${STATE_TEXT[entry.from]} → ${STATE_TEXT[entry.to]}`;
  return `Dia ${entry.day}: ${EVENT_TEXT[entry.event]} entre ${pair} (${change}).`;
}
