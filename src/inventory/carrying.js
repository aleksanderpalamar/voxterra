const CARRY_PER_STRENGTH = 15;
const DRAG_PER_STRENGTH = 30;
const HEAVY_SPEED_FEET = 5;

export const Load = Object.freeze({
  NORMAL: 'normal',
  HEAVY: 'heavy',
});

export function carryCapacity(strength) {
  return strength * CARRY_PER_STRENGTH;
}

export function dragCapacity(strength) {
  return strength * DRAG_PER_STRENGTH;
}

export function loadOf(weight, strength) {
  return weight > carryCapacity(strength) ? Load.HEAVY : Load.NORMAL;
}

export function loadSpeedFactor(load, speedFeet) {
  return load === Load.HEAVY ? HEAVY_SPEED_FEET / speedFeet : 1;
}
