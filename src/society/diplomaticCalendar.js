import { DiplomaticEvent } from '../social/factionRelations.js';
import { Goal } from './factions.js';
import { Salt, hashText, seededRandom } from './seeding.js';

export const DAILY_CHANCES = Object.freeze({
  tradeBase: 0.04,
  tradePerComplement: 0.02,
  maxComplements: 4,
  tradeGoal: 0.06,
  scarcityPerContested: 0.03,
  maxContested: 4,
  disputeBase: 0.01,
  disputeExpansion: 0.05,
});

export const DRIFT_PER_DAY = 1;

function resourceSplit(first, second) {
  const a = new Set(Object.keys(first.resources));
  const b = new Set(Object.keys(second.resources));
  const contested = [...a].filter((resource) => b.has(resource)).length;
  return { contested, complements: a.size + b.size - 2 * contested };
}

function hasGoal(faction, goal) {
  return faction.goals.includes(goal);
}

export function eventChances(first, second) {
  const chances = DAILY_CHANCES;
  const { contested, complements } = resourceSplit(first, second);
  const trading = hasGoal(first, Goal.TRADE) || hasGoal(second, Goal.TRADE);
  const expanding = hasGoal(first, Goal.EXPANSION) || hasGoal(second, Goal.EXPANSION);
  return Object.freeze([
    [DiplomaticEvent.TRADE, chances.tradeBase + Math.min(complements, chances.maxComplements) * chances.tradePerComplement + (trading ? chances.tradeGoal : 0)],
    [DiplomaticEvent.RESOURCE_SCARCITY, Math.min(contested, chances.maxContested) * chances.scarcityPerContested],
    [DiplomaticEvent.TERRITORIAL_DISPUTE, chances.disputeBase + (expanding ? chances.disputeExpansion : 0)],
  ]);
}

export function dailyEvent(seed, first, second, day) {
  const [a, b] = [first, second].sort((x, y) => x.id.localeCompare(y.id));
  const draw = seededRandom(seed, Salt.DIPLOMACY, day, hashText(a.id), hashText(b.id))();
  let threshold = 0;
  for (const [event, chance] of eventChances(a, b)) {
    threshold += chance;
    if (draw < threshold) return event;
  }
  return null;
}

export function driftToward(score, baseline) {
  if (score === baseline) return 0;
  return Math.sign(baseline - score) * Math.min(DRIFT_PER_DAY, Math.abs(baseline - score));
}
