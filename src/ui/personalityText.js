import { Ideal, Temperament } from '../society/personality.js';

const TEMPERAMENT_TEXT = Object.freeze({
  [Temperament.CHEERFUL]: 'alegre',
  [Temperament.RESERVED]: 'reservado',
  [Temperament.CURIOUS]: 'curioso',
  [Temperament.GRUFF]: 'ranzinza',
  [Temperament.CAUTIOUS]: 'cauteloso',
  [Temperament.BOLD]: 'ousado',
  [Temperament.PATIENT]: 'paciente',
  [Temperament.RESTLESS]: 'inquieto',
});

const IDEAL_TEXT = Object.freeze({
  [Ideal.COMMUNITY]: 'a comunidade',
  [Ideal.TRADITION]: 'a tradição',
  [Ideal.FREEDOM]: 'a liberdade',
  [Ideal.PROSPERITY]: 'a prosperidade',
  [Ideal.KNOWLEDGE]: 'o conhecimento',
  [Ideal.FAITH]: 'a fé',
  [Ideal.HONOR]: 'a honra',
  [Ideal.CRAFT]: 'o ofício',
});

export function describePersonality({ temperament, ideal }) {
  return `Parece ${TEMPERAMENT_TEXT[temperament]} e valoriza ${IDEAL_TEXT[ideal]}.`;
}
