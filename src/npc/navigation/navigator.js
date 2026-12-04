import { findPath } from './pathSearch.js';
import { walkableLine } from './sightLine.js';
import { Passage, outcome } from './passage.js';

const cellCenter = ({ x, z }) => ({ x: x + 0.5, z: z + 0.5 });
const NEARBY = Object.freeze([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]);
const isOutdoor = (point) => point.y === null || point.y === undefined;

export class Navigator {
  constructor(grid) {
    this.grid = grid;
  }

  cellAt(point, nearY) {
    const x = Math.floor(point.x);
    const z = Math.floor(point.z);
    const y = isOutdoor(point) ? this.grid.surfaceNear(x, z, nearY) : this.grid.standAt(x, z, Math.floor(point.y));
    return y === null ? null : { x, y, z };
  }

  standingSpot(waypoint, nearY) {
    const offsets = isOutdoor(waypoint) ? NEARBY : NEARBY.slice(0, 1);
    for (const [dx, dz] of offsets) {
      const point = dx === 0 && dz === 0 ? waypoint : Object.freeze({ ...waypoint, x: waypoint.x + dx, z: waypoint.z + dz });
      const cell = this.cellAt(point, nearY);
      if (cell !== null) return { point, cell };
    }
    return null;
  }

  isLoadedAt(point) {
    return this.grid.isLoaded(Math.floor(point.x), Math.floor(point.z));
  }

  refine(from, route) {
    if (![from, ...route].every((point) => this.isLoadedAt(point))) return outcome(Passage.UNCHECKED, route);
    let cell = this.cellAt({ x: from.x, z: from.z }, Math.floor(from.y));
    if (cell === null) return outcome(Passage.UNCHECKED, route);
    let previous = from;
    const refined = [];
    for (const waypoint of route) {
      const spot = this.standingSpot(waypoint, cell.y);
      const legs = spot === null ? null : this.leg(previous, cell, spot.point, spot.cell);
      if (legs === null) return outcome(Passage.BLOCKED, []);
      refined.push(...legs);
      cell = spot.cell;
      previous = spot.point;
    }
    return outcome(Passage.OPEN, refined);
  }

  leg(from, start, waypoint, goal) {
    if (walkableLine(this.grid, from, waypoint, start.y) !== null) return [waypoint];
    const cells = findPath(start, goal, (cell) => this.grid.neighbours(cell));
    if (cells === null) return null;
    return [...this.corners(cells).slice(0, -1), waypoint];
  }

  corners(cells) {
    const corners = [];
    for (let from = 0; from < cells.length - 1;) {
      let to = cells.length - 1;
      while (to > from + 1 && walkableLine(this.grid, cellCenter(cells[from]), cellCenter(cells[to]), cells[from].y) === null) to -= 1;
      corners.push(Object.freeze(cellCenter(cells[to])));
      from = to;
    }
    return corners;
  }
}
