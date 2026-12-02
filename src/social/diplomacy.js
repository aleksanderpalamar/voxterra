export const DiplomaticState = Object.freeze({
  ALLIANCE: 'alliance',
  FRIENDSHIP: 'friendship',
  NEUTRALITY: 'neutrality',
  DISTRUST: 'distrust',
  RIVALRY: 'rivalry',
  HOSTILITY: 'hostility',
  WAR: 'war',
});

export const RELATION_LIMIT = 100;
export const TRANSITION_MARGIN = 5;

const LADDER = Object.freeze([
  Object.freeze({ state: DiplomaticState.ALLIANCE, floor: 60 }),
  Object.freeze({ state: DiplomaticState.FRIENDSHIP, floor: 25 }),
  Object.freeze({ state: DiplomaticState.NEUTRALITY, floor: -24 }),
  Object.freeze({ state: DiplomaticState.DISTRUST, floor: -49 }),
  Object.freeze({ state: DiplomaticState.RIVALRY, floor: -74 }),
  Object.freeze({ state: DiplomaticState.HOSTILITY, floor: -99 }),
  Object.freeze({ state: DiplomaticState.WAR, floor: -RELATION_LIMIT }),
]);

export const DIPLOMATIC_STATES = Object.freeze(LADDER.map((rung) => rung.state));

export function clampRelation(score) {
  return Math.max(-RELATION_LIMIT, Math.min(RELATION_LIMIT, score));
}

export function stateForScore(score) {
  return LADDER.find((rung) => clampRelation(score) >= rung.floor).state;
}

function rank(state) {
  return DIPLOMATIC_STATES.indexOf(state);
}

function targetState(current, score) {
  const better = stateForScore(score - TRANSITION_MARGIN);
  if (rank(better) < rank(current)) return better;
  const worse = stateForScore(score);
  if (rank(worse) > rank(current)) return worse;
  return current;
}

export function nextState(current, score) {
  const target = targetState(current, score);
  const step = Math.sign(rank(target) - rank(current));
  return DIPLOMATIC_STATES[rank(current) + step];
}
