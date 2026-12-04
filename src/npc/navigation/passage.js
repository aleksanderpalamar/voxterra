export const Passage = Object.freeze({
  OPEN: 'open',
  BLOCKED: 'blocked',
  UNCHECKED: 'unchecked',
});

export function outcome(passage, route) {
  return Object.freeze({ passage, route });
}

export const STRAIGHT_ROUTES = Object.freeze({ refine: (from, route) => outcome(Passage.UNCHECKED, route) });

export function firstReachable(candidates, routeTo) {
  for (const target of candidates) {
    const result = routeTo(target);
    if (result.passage !== Passage.BLOCKED) return Object.freeze({ target, route: result.route });
  }
  return null;
}
