export const REGION_SIZE = 512;
export const SITE_CELLS_PER_SIDE = 2;
export const SITE_CELL_SIZE = REGION_SIZE / SITE_CELLS_PER_SIDE;
export const SITE_MARGIN = 48;

export function regionOf(x, z) {
  return { regionX: Math.floor(x / REGION_SIZE), regionZ: Math.floor(z / REGION_SIZE) };
}

export function regionId(regionX, regionZ) {
  return `${regionX}:${regionZ}`;
}

export function siteCells(regionX, regionZ) {
  const cells = [];
  for (let cellZ = 0; cellZ < SITE_CELLS_PER_SIDE; cellZ += 1) {
    for (let cellX = 0; cellX < SITE_CELLS_PER_SIDE; cellX += 1) {
      cells.push({
        index: cellZ * SITE_CELLS_PER_SIDE + cellX,
        originX: regionX * REGION_SIZE + cellX * SITE_CELL_SIZE,
        originZ: regionZ * REGION_SIZE + cellZ * SITE_CELL_SIZE,
      });
    }
  }
  return cells;
}

export function neighbourRegions(regionX, regionZ) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => ({ regionX: regionX + dx, regionZ: regionZ + dz }));
}
