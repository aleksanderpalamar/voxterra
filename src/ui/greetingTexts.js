import { Kinship } from '../society/kinship.js';
import { hashText } from '../society/seeding.js';

export const KINSHIP_TEXT = Object.freeze({
  [Kinship.KIN]: 'Mesmo povo',
  [Kinship.FAMILIAR]: null,
  [Kinship.STRANGER]: 'Forasteiro',
});

const GREETINGS = Object.freeze({
  [Kinship.KIN]: Object.freeze([
    (place) => `— Que alegria ver alguém do meu próprio povo em ${place}!`,
    () => '— Ah, um rosto da minha gente! Boas-vindas de verdade.',
  ]),
  [Kinship.FAMILIAR]: Object.freeze([
    (place) => `— Boas-vindas a ${place}. Em que posso ajudar?`,
    (place) => `— Gente como você é sempre bem recebida em ${place}.`,
  ]),
  [Kinship.STRANGER]: Object.freeze([
    (place) => `— Não é todo dia que alguém como você aparece em ${place}...`,
    () => '— Pois não? Você não é daqui, é?',
  ]),
});

export function greetingFor(npc, settlementName, kinship) {
  const options = GREETINGS[kinship];
  return options[hashText(npc.id) % options.length](settlementName);
}
