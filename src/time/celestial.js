import { HOURS_PER_DAY } from './worldClock.js';

export const ORBIT_TILT = (25 * Math.PI) / 180;
const SUNRISE_HOUR = 6;

export function sunDirection(hour) {
  const angle = ((hour - SUNRISE_HOUR) / HOURS_PER_DAY) * Math.PI * 2;
  const elevation = Math.sin(angle);
  return Object.freeze({
    x: Math.cos(angle),
    y: elevation * Math.cos(ORBIT_TILT),
    z: elevation * Math.sin(ORBIT_TILT),
  });
}

export function moonDirection(hour) {
  const sun = sunDirection(hour);
  return Object.freeze({ x: -sun.x, y: -sun.y, z: -sun.z });
}

export function keyLightDirection(hour) {
  const sun = sunDirection(hour);
  return sun.y >= 0 ? sun : moonDirection(hour);
}
