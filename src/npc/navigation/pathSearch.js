import { MinHeap } from './minHeap.js';

export const DEFAULT_SEARCH_LIMIT = 4000;

const keyOf = ({ x, y, z }) => `${x},${y},${z}`;

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
}

function traceBack(cameFrom, last) {
  const cells = [];
  for (let cell = last; cell !== null; cell = cameFrom.get(keyOf(cell))) cells.unshift(cell);
  return cells;
}

export function findPath(start, goal, neighbours, limit = DEFAULT_SEARCH_LIMIT) {
  const cameFrom = new Map([[keyOf(start), null]]);
  const cost = new Map([[keyOf(start), 0]]);
  const open = new MinHeap();
  open.push(start, distance(start, goal));
  for (let expanded = 0; open.size > 0 && expanded < limit; expanded += 1) {
    const cell = open.pop();
    if (cell.x === goal.x && cell.z === goal.z) return traceBack(cameFrom, cell);
    const reached = cost.get(keyOf(cell)) + 1;
    for (const next of neighbours(cell)) {
      const key = keyOf(next);
      if (cost.has(key) && cost.get(key) <= reached) continue;
      cost.set(key, reached);
      cameFrom.set(key, cell);
      open.push(next, reached + distance(next, goal));
    }
  }
  return null;
}
