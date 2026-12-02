import { NamingTradition } from './cultures.js';
import { pickOne } from './seeding.js';

function tradition(starts, middles, endings, placeEndings, familyEndings) {
  return Object.freeze({ starts, middles, endings, placeEndings, familyEndings });
}

const TRADITIONS = Object.freeze({
  [NamingTradition.LILTING]: tradition(
    ['Ae', 'Ili', 'Sae', 'Ny', 'Ela', 'Thia', 'Lue', 'Ori', 'Myr', 'Cae'],
    ['la', 'ri', 'no', 'ven', 'sha', 'li', 'the', 'wy'],
    ['ra', 'el', 'is', 'wen', 'ith', 'ae', 'ian', 'ora'],
    ['vale', 'glade', 'mere', 'shade', 'wyn'],
    ['leaf', 'song', 'brook', 'dew', 'whisper'],
  ),
  [NamingTradition.STONEBORN]: tradition(
    ['Bra', 'Dur', 'Ka', 'Thor', 'Gri', 'Har', 'Bol', 'Ska', 'Vor', 'Ung'],
    ['m', 'gr', 'ld', 'rn', 'k', 'th', 'dd', 'rv'],
    ['in', 'ak', 'or', 'ek', 'una', 'ild', 'rim', 'ok'],
    ['hold', 'forge', 'deep', 'helm', 'gard'],
    ['anvil', 'stone', 'beard', 'flint', 'hammer'],
  ),
  [NamingTradition.HEARTH]: tradition(
    ['Al', 'Ben', 'Cor', 'Del', 'Ed', 'Fen', 'Ger', 'Hal', 'Mar', 'Wil'],
    ['a', 'e', 'o', 'ri', 'na', 'do', 'li', 'ra'],
    ['ric', 'wyn', 'da', 'ton', 'mund', 'ette', 'bert', 'sy'],
    ['ford', 'bury', 'stead', 'wick', 'ham'],
    ['miller', 'brook', 'field', 'thatch', 'cooper'],
  ),
  [NamingTradition.WINDSWEPT]: tradition(
    ['Ka', 'Zha', 'Ru', 'Tam', 'Oq', 'Sar', 'Ib', 'Dra', 'Ma', 'Kes'],
    ['ha', 'zu', 'ri', 'ka', 'du', 'mi', 'sa', 'ar'],
    ['an', 'ur', 'esh', 'im', 'ai', 'ak', 'ira', 'un'],
    ['kar', 'sund', 'tash', 'dun', 'qal'],
    ['wind', 'dune', 'horn', 'ember', 'sky'],
  ),
});

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function givenName(random, naming) {
  const { starts, middles, endings } = TRADITIONS[naming];
  const middle = random() < 0.5 ? pickOne(random, middles) : '';
  return `${pickOne(random, starts)}${middle}${pickOne(random, endings)}`;
}

export function familyName(random, naming) {
  const { starts, familyEndings } = TRADITIONS[naming];
  return capitalize(`${pickOne(random, starts).toLowerCase()}${pickOne(random, familyEndings)}`);
}

export function placeName(random, naming) {
  const { starts, middles, placeEndings } = TRADITIONS[naming];
  return `${pickOne(random, starts)}${pickOne(random, middles)}${pickOne(random, placeEndings)}`;
}
