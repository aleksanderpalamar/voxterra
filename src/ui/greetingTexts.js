import { Kinship } from '../society/kinship.js';
import { Trust } from '../social/localTrust.js';

export const KINSHIP_TEXT = Object.freeze({
  [Kinship.KIN]: 'Mesmo povo',
  [Kinship.FAMILIAR]: null,
  [Kinship.UNCOMMON]: null,
});

export const TRUST_TEXT = Object.freeze({
  [Trust.TRUSTED]: 'De confiança',
  [Trust.UNKNOWN]: 'Desconhecido',
  [Trust.DISTRUSTED]: 'Malvisto',
});

const UNKNOWN_GREETINGS = Object.freeze({
  [Kinship.KIN]: (place) => `— Alguém do meu povo... mas não conheço você. O que traz você a ${place}?`,
  [Kinship.FAMILIAR]: (place) => `— Boas-vindas a ${place}. Não conheço você; em que posso ajudar?`,
  [Kinship.UNCOMMON]: (place) => `— Não é todo dia que alguém como você aparece em ${place}. Em que posso ajudar?`,
});

const TRUSTED_GREETINGS = Object.freeze({
  [Kinship.KIN]: () => '— Que bom ver você de novo, gente do meu povo!',
  [Kinship.FAMILIAR]: (place) => `— Que bom ver você de novo em ${place}!`,
  [Kinship.UNCOMMON]: (place) => `— Que bom ver você de novo em ${place}!`,
});

const DISTRUSTED_GREETING = () => '— Hm. Diga o que quer e fique onde eu possa ver você.';

export function greetingFor(npc, settlementName, { kinship, trust }) {
  if (trust === Trust.DISTRUSTED) return DISTRUSTED_GREETING();
  const greetings = trust === Trust.TRUSTED ? TRUSTED_GREETINGS : UNKNOWN_GREETINGS;
  return greetings[kinship](settlementName);
}
