import { householdOf, npcId } from './npcIdentity.js';
import { Salt, seededRandom } from './seeding.js';

export const Bond = Object.freeze({
  FAMILY: 'family',
  FRIEND: 'friend',
  RIVAL: 'rival',
});

export const BOND_CHANCES = Object.freeze({ [Bond.FRIEND]: 0.12, [Bond.RIVAL]: 0.05 });

export function bondBetween(seed, settlement, first, second) {
  if (first === second) return null;
  if (householdOf(first) === householdOf(second)) return Bond.FAMILY;
  const [low, high] = first < second ? [first, second] : [second, first];
  const chance = seededRandom(seed, Salt.BOND, settlement.regionX, settlement.regionZ, settlement.cellIndex, low, high)();
  if (chance < BOND_CHANCES[Bond.FRIEND]) return Bond.FRIEND;
  if (chance < BOND_CHANCES[Bond.FRIEND] + BOND_CHANCES[Bond.RIVAL]) return Bond.RIVAL;
  return null;
}

export function bondsOf(seed, settlement, index) {
  const bonds = [];
  for (let other = 0; other < settlement.population; other += 1) {
    const bond = bondBetween(seed, settlement, index, other);
    if (bond !== null) bonds.push(Object.freeze({ npcId: npcId(settlement.id, other), bond }));
  }
  return Object.freeze(bonds);
}
