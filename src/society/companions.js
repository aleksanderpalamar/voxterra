import { Bond } from './npcBonds.js';

const CLOSE_BONDS = Object.freeze([Bond.FAMILY, Bond.FRIEND]);

export function plazaCompanions(residents, bondOf) {
  const partners = new Map();
  residents.forEach((first) => {
    if (partners.has(first.index)) return;
    const partner = residents.find((second) => second.index > first.index && !partners.has(second.index)
      && second.species !== first.species && CLOSE_BONDS.includes(bondOf(first.index, second.index)));
    if (partner === undefined) return;
    partners.set(first.index, partner.index);
    partners.set(partner.index, first.index);
  });
  return partners;
}
