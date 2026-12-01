const FEET_PER_LEVEL = 5;

export function exhaustionSpeedFactor(level, speedFeet) {
  return Math.max(0, speedFeet - FEET_PER_LEVEL * level) / speedFeet;
}
