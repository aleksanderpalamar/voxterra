import { pickOne } from './seeding.js';

export const Temperament = Object.freeze({
  CHEERFUL: 'cheerful',
  RESERVED: 'reserved',
  CURIOUS: 'curious',
  GRUFF: 'gruff',
  CAUTIOUS: 'cautious',
  BOLD: 'bold',
  PATIENT: 'patient',
  RESTLESS: 'restless',
});

export const Ideal = Object.freeze({
  COMMUNITY: 'community',
  TRADITION: 'tradition',
  FREEDOM: 'freedom',
  PROSPERITY: 'prosperity',
  KNOWLEDGE: 'knowledge',
  FAITH: 'faith',
  HONOR: 'honor',
  CRAFT: 'craft',
});

export function rollPersonality(random) {
  return Object.freeze({
    temperament: pickOne(random, Object.values(Temperament)),
    ideal: pickOne(random, Object.values(Ideal)),
  });
}
