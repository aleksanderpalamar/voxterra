const SAMPLE_STEP = 0.25;
const BODY_HALF_WIDTH = 0.3;
const SIDES = Object.freeze([0, -1, 1]);

function sideOffset(dx, dz, length) {
  if (length === 0) return { x: 0, z: 0 };
  return { x: (-dz / length) * BODY_HALF_WIDTH, z: (dx / length) * BODY_HALF_WIDTH };
}

function stepOnto(grid, x, z, levels, side) {
  const cellX = Math.floor(x + side.x);
  const cellZ = Math.floor(z + side.z);
  const key = `${cellX},${cellZ}`;
  if (levels.cells.has(key)) return levels.cells.get(key);
  const y = grid.standAt(cellX, cellZ, levels.current);
  const level = y !== null && y <= levels.current + 1 ? y : null;
  levels.cells.set(key, level);
  return level;
}

export function walkableLine(grid, from, to, startY) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);
  const side = sideOffset(dx, dz, length);
  const steps = Math.max(1, Math.ceil(length / SAMPLE_STEP));
  const levels = { current: startY, cells: new Map() };
  for (let i = 0; i <= steps; i += 1) {
    const x = from.x + (dx * i) / steps;
    const z = from.z + (dz * i) / steps;
    const [center, ...edges] = SIDES.map((factor) => stepOnto(grid, x, z, levels, { x: side.x * factor, z: side.z * factor }));
    if (center === null || edges.some((level) => level === null)) return null;
    levels.current = center;
  }
  return levels.current;
}
