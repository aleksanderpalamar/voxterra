import { neighbourRegions } from '../society/regions.js';

export function neighbourNews(atlas, settlement) {
  const regions = [{ regionX: settlement.regionX, regionZ: settlement.regionZ }, ...neighbourRegions(settlement.regionX, settlement.regionZ)];
  const others = regions
    .flatMap(({ regionX, regionZ }) => atlas.region(regionX, regionZ).settlements)
    .filter((other) => other.id !== settlement.id);
  if (others.length === 0) return null;
  const offset = (other) => ({ dx: other.position.x - settlement.position.x, dz: other.position.z - settlement.position.z });
  const distance = (other) => Math.hypot(offset(other).dx, offset(other).dz);
  const nearest = others.reduce((best, other) => (distance(other) < distance(best) ? other : best));
  return Object.freeze({ settlement: nearest, ...offset(nearest), distance: Math.round(distance(nearest)) });
}
