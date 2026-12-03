const COINCIDENT = 1e-6;
const FALLBACK_DIRECTION = Object.freeze({ x: 1, z: 0 });

function overlapsVertically(a, b) {
  return a.position.y < b.position.y + b.body.height && b.position.y < a.position.y + a.body.height;
}

function directionBetween(dx, dz, distance) {
  if (distance < COINCIDENT) return FALLBACK_DIRECTION;
  return { x: dx / distance, z: dz / distance };
}

export function separation(mover, obstacle) {
  if (!overlapsVertically(mover, obstacle)) return null;
  const dx = mover.position.x - obstacle.position.x;
  const dz = mover.position.z - obstacle.position.z;
  const distance = Math.hypot(dx, dz);
  const reach = (mover.body.width + obstacle.body.width) / 2;
  if (distance >= reach) return null;
  const direction = directionBetween(dx, dz, distance);
  const overlap = reach - distance;
  return { x: direction.x * overlap, z: direction.z * overlap };
}

function addTo(push, delta, share) {
  push.x += delta.x * share;
  push.z += delta.z * share;
}

export function crowdPushes(movers, obstacles) {
  const pushes = movers.map(() => ({ x: 0, z: 0 }));
  movers.forEach((mover, index) => {
    for (let other = index + 1; other < movers.length; other += 1) {
      const delta = separation(mover, movers[other]);
      if (delta === null) continue;
      addTo(pushes[index], delta, 0.5);
      addTo(pushes[other], delta, -0.5);
    }
    obstacles.forEach((obstacle) => {
      const delta = separation(mover, obstacle);
      if (delta !== null) addTo(pushes[index], delta, 1);
    });
  });
  return pushes;
}
