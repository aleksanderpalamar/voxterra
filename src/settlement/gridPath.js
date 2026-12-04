const NEIGHBOURS = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);
const SIGHT_STEP = 0.25;
const BODY_HALF_WIDTH = 0.3;

const key = (x, z) => `${x},${z}`;
const center = ({ x, z }) => ({ x: x + 0.5, z: z + 0.5 });

function withinArea(area, x, z) {
  return x >= area.minX && x <= area.maxX && z >= area.minZ && z <= area.maxZ;
}

function traceBack(cameFrom, goal) {
  const cells = [];
  for (let cell = goal; cell !== null; cell = cameFrom.get(key(cell.x, cell.z))) cells.unshift(cell);
  return cells;
}

export function findGridPath(start, goal, area, isOpen) {
  if (!isOpen(start.x, start.z) || !isOpen(goal.x, goal.z)) return null;
  const cameFrom = new Map([[key(start.x, start.z), null]]);
  const frontier = [start];
  for (let index = 0; index < frontier.length; index += 1) {
    const cell = frontier[index];
    if (cell.x === goal.x && cell.z === goal.z) return traceBack(cameFrom, cell);
    for (const [dx, dz] of NEIGHBOURS) {
      const next = { x: cell.x + dx, z: cell.z + dz };
      if (cameFrom.has(key(next.x, next.z)) || !withinArea(area, next.x, next.z) || !isOpen(next.x, next.z)) continue;
      cameFrom.set(key(next.x, next.z), cell);
      frontier.push(next);
    }
  }
  return null;
}

function isClearLine(from, to, isOpen) {
  const length = Math.hypot(to.x - from.x, to.z - from.z);
  const steps = Math.max(1, Math.ceil(length / SIGHT_STEP));
  const side = length === 0 ? { x: 0, z: 0 } : { x: (-(to.z - from.z) / length) * BODY_HALF_WIDTH, z: ((to.x - from.x) / length) * BODY_HALF_WIDTH };
  for (let i = 0; i <= steps; i += 1) {
    const x = from.x + ((to.x - from.x) * i) / steps;
    const z = from.z + ((to.z - from.z) * i) / steps;
    for (const offset of [-1, 0, 1]) {
      if (!isOpen(Math.floor(x + side.x * offset), Math.floor(z + side.z * offset))) return false;
    }
  }
  return true;
}

export function straighten(cells, isOpen) {
  const points = cells.map(center);
  const corners = [];
  let from = 0;
  while (from < points.length - 1) {
    let to = points.length - 1;
    while (to > from + 1 && !isClearLine(points[from], points[to], isOpen)) to -= 1;
    corners.push(Object.freeze(points[to]));
    from = to;
  }
  return corners;
}
