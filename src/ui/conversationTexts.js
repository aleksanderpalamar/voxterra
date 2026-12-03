import { Attitude } from '../social/attitude.js';
import { InfluenceApproach, InfluenceOutcome } from '../social/influence.js';
import { EncounterOutcome } from '../social/socialEncounter.js';
import { InsightOutcome } from '../social/socialActions.js';
import { TradeOutcome } from '../trade/tradeDesk.js';

export const ATTITUDE_TEXT = Object.freeze({
  [Attitude.FRIENDLY]: 'Amigável',
  [Attitude.INDIFFERENT]: 'Indiferente',
  [Attitude.HOSTILE]: 'Hostil',
});

export const APPROACH_TEXT = Object.freeze({
  [InfluenceApproach.PERSUADE]: 'Persuadir',
  [InfluenceApproach.AMUSE]: 'Entreter',
  [InfluenceApproach.DECEIVE]: 'Enganar',
  [InfluenceApproach.INTIMIDATE]: 'Intimidar',
});

export const DISCOUNT_TEXT = Object.freeze({
  [InfluenceOutcome.COMPLIED]: 'Aceitou: 20% de desconto por 24 horas.',
  [InfluenceOutcome.FAILED]: 'Recusou. Só dá para pedir de novo daqui a 24 horas.',
  [InfluenceOutcome.REFUSED]: 'Recusou sem discutir.',
  [EncounterOutcome.LOCKED_OUT]: 'Já recusou hoje. Tente de novo amanhã.',
});

export const STATECRAFT_TEXT = Object.freeze({
  [InfluenceOutcome.COMPLIED]: 'aceitou.',
  [InfluenceOutcome.FAILED]: 'recusou. Só dá para tentar de novo daqui a 24 horas.',
  [InfluenceOutcome.REFUSED]: 'recusou sem discutir.',
  [EncounterOutcome.LOCKED_OUT]: 'já recusou hoje. Tente de novo amanhã.',
});

export const INSIGHT_TEXT = Object.freeze({
  [InsightOutcome.CONCEALED]: 'Você não consegue ler as intenções. Tente de novo amanhã.',
  [InsightOutcome.LOCKED_OUT]: 'Você já tentou hoje. Tente de novo amanhã.',
});

export const TRADE_TEXT = Object.freeze({
  [TradeOutcome.SHORT]: 'Dinheiro insuficiente.',
  [TradeOutcome.NO_ROOM]: 'Sem espaço no inventário.',
  [TradeOutcome.TOO_HEAVY]: 'Peso demais para carregar.',
  [TradeOutcome.NOT_OFFERED]: 'Não oferece isso.',
  [TradeOutcome.NOT_WANTED]: 'Não compra isso.',
  [TradeOutcome.WORTHLESS]: 'Não vale nada para quem compra.',
  [TradeOutcome.NOTHING_TO_SELL]: 'Você não tem isso.',
  [TradeOutcome.SOLD_OUT]: 'Já foi usado hoje. Volte amanhã.',
  [TradeOutcome.ALREADY_EQUIPPED]: 'Você já carrega uma mochila.',
});

export function checkText(check) {
  if (check === null) return '';
  const bonus = check.total - check.d20;
  return ` (d20 ${check.d20} ${bonus >= 0 ? '+' : '−'} ${Math.abs(bonus)} = ${check.total} contra CD ${check.dc})`;
}

export function contestText(contest) {
  if (contest === null) return '';
  return ` (Insight ${contest.first} contra Deception ${contest.second})`;
}
