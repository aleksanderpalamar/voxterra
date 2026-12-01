import { Vitals } from '../src/survival/vitals.js';

export function scriptedDice(values) {
  const queue = [...values];
  return (sides) => {
    if (queue.length === 0) throw new Error(`Sem dado roteirizado para d${sides}`);
    return queue.shift();
  };
}

export function createVitals({ maxHitPoints = 12, hitDie = 10, constitutionModifier = 2, relentlessEndurance = false, rolls = [] } = {}) {
  return new Vitals({ maxHitPoints, hitDie, hitDice: 1, constitutionModifier, relentlessEndurance, roll: scriptedDice(rolls) });
}
