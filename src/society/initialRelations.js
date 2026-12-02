import { clampRelation } from '../social/diplomacy.js';
import { Goal } from './factions.js';
import { Salt, hashText, randomBetween, seededRandom } from './seeding.js';

export const RELATION_FACTORS = Object.freeze({
  temperament: 20,
  sharedCulture: 15,
  perComplement: 3,
  maxComplements: 4,
  perContested: 5,
  rivalExpansion: 10,
});

function resourceSplit(first, second) {
  const a = new Set(Object.keys(first.resources));
  const b = new Set(Object.keys(second.resources));
  const contested = [...a].filter((resource) => b.has(resource)).length;
  return { contested, complements: a.size + b.size - 2 * contested };
}

function bothExpanding(first, second) {
  return first.goals.includes(Goal.EXPANSION) && second.goals.includes(Goal.EXPANSION);
}

export function initialRelation(seed, first, second) {
  const [a, b] = [first, second].sort((x, y) => x.id.localeCompare(y.id));
  const random = seededRandom(seed, Salt.RELATION, hashText(a.id), hashText(b.id));
  const factors = RELATION_FACTORS;
  const { contested, complements } = resourceSplit(a, b);
  const score = randomBetween(random, -factors.temperament, factors.temperament)
    + (a.culture === b.culture ? factors.sharedCulture : 0)
    + Math.min(complements, factors.maxComplements) * factors.perComplement
    - contested * factors.perContested
    - (bothExpanding(a, b) ? factors.rivalExpansion : 0);
  return clampRelation(score);
}
