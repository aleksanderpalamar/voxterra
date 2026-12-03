import { neighbourRegions, regionOf } from './regions.js';

export function distanceToSettlement(settlement, position) {
  return Math.hypot(settlement.position.x - position.x, settlement.position.z - position.z);
}

export function settlementsAround(atlas, position) {
  const { regionX, regionZ } = regionOf(position.x, position.z);
  return [{ regionX, regionZ }, ...neighbourRegions(regionX, regionZ)]
    .flatMap((region) => atlas.region(region.regionX, region.regionZ).settlements)
    .sort((a, b) => distanceToSettlement(a, position) - distanceToSettlement(b, position));
}
