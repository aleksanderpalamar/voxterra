import { Profession } from '../society/professions.js';
import { rollDice } from '../combat/rolls.js';
import { gold, silver } from './coins.js';

export const Service = Object.freeze({
  LODGING: 'lodging',
  HEALING_WORD: 'healing-word',
});

export const PRIEST_SPELLCASTING_MODIFIER = 2;
export const HEALING_WORD_DICE = Object.freeze({ count: 2, sides: 4, bonus: PRIEST_SPELLCASTING_MODIFIER });

function service(id, name, cost, provider, usesPerDay) {
  return Object.freeze({ id, name, cost, provider, usesPerDay });
}

export const SERVICES = Object.freeze({
  [Service.LODGING]: service(Service.LODGING, 'Inn Stay (Modest)', silver(5), Profession.LEADER, Infinity),
  [Service.HEALING_WORD]: service(Service.HEALING_WORD, 'Healing Word', gold(50), Profession.PRIEST, 1),
});

export function servicesOf(profession) {
  return Object.values(SERVICES).filter((entry) => entry.provider === profession);
}

export function healingWordAmount(roll) {
  return rollDice(roll, HEALING_WORD_DICE);
}
