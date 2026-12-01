export const AimKind = Object.freeze({
  ITEM: 'item',
  STASH: 'stash',
});

export function aimAt(targets, eye, direction, maxDistance) {
  return targets.reduce((best, { center, radius, value }) => {
    const toCenter = { x: center.x - eye.x, y: center.y - eye.y, z: center.z - eye.z };
    const along = toCenter.x * direction.x + toCenter.y * direction.y + toCenter.z * direction.z;
    if (along < 0) return best;
    const missSquared = toCenter.x ** 2 + toCenter.y ** 2 + toCenter.z ** 2 - along ** 2;
    if (missSquared > radius ** 2) return best;
    const distance = along - Math.sqrt(radius ** 2 - missSquared);
    if (distance > maxDistance || (best !== null && distance >= best.distance)) return best;
    return { value, distance };
  }, null);
}
