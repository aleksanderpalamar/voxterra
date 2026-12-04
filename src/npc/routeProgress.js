export const SKIP_REACH = 0.9;
export const SKIP_LOOKAHEAD = 8;

export function passedWaypoints(route, position) {
  let passed = 0;
  const horizon = Math.min(route.length, SKIP_LOOKAHEAD);
  for (let index = 1; index < horizon; index += 1) {
    if (Math.hypot(route[index].x - position.x, route[index].z - position.z) < SKIP_REACH) passed = index;
  }
  return passed;
}
