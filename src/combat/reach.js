import { feetToBlocks } from '../world/scale.js';

const AXES = Object.freeze([['minX', 'maxX'], ['minY', 'maxY'], ['minZ', 'maxZ']]);

export function boxDistance(first, second) {
  const gaps = AXES.map(([min, max]) => Math.max(0, second[min] - first[max], first[min] - second[max]));
  return Math.hypot(...gaps);
}

export function withinReach(body, target, reachFeet) {
  return boxDistance(body, target) <= feetToBlocks(reachFeet);
}
