export const DeathSaveResult = Object.freeze({
  PENDING: 'pending',
  STABLE: 'stable',
  DEAD: 'dead',
  REVIVED: 'revived',
});

const SAVES_TO_RESOLVE = 3;
const SUCCESS_THRESHOLD = 10;
const NATURAL_SUCCESS = 20;
const NATURAL_FAILURE = 1;

export const NO_DEATH_SAVES = Object.freeze({ successes: 0, failures: 0 });

function resolve(saves) {
  if (saves.failures >= SAVES_TO_RESOLVE) return DeathSaveResult.DEAD;
  if (saves.successes >= SAVES_TO_RESOLVE) return DeathSaveResult.STABLE;
  return DeathSaveResult.PENDING;
}

export function addFailures(saves, count) {
  const next = { ...saves, failures: saves.failures + count };
  return { saves: next, result: resolve(next) };
}

export function applyDeathSave(saves, die, penalty) {
  if (die === NATURAL_SUCCESS) return { saves: NO_DEATH_SAVES, result: DeathSaveResult.REVIVED };
  if (die === NATURAL_FAILURE) return addFailures(saves, 2);
  if (die - penalty >= SUCCESS_THRESHOLD) {
    const next = { ...saves, successes: saves.successes + 1 };
    return { saves: next, result: resolve(next) };
  }
  return addFailures(saves, 1);
}
