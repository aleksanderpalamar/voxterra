import { findPath } from './pathSearch.js';
import { walkableLine } from './sightLine.js';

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

  refine(from, route) {
    let cell = this.cellAt({ x: from.x, z: from.z }, Math.floor(from.y));
    let previous = from;
    return route.flatMap((waypoint) => {
      const spot = this.standingSpot(waypoint, cell?.y ?? Math.floor(from.y));
      const target = spot?.point ?? waypoint;
      const legs = cell === null || spot === null ? [target] : this.leg(previous, cell, target, spot.cell);
      cell = spot?.cell ?? null;
      previous = target;
      return legs;
    });
  }

  leg(from, start, waypoint, goal) {
    if (walkableLine(this.grid, from, waypoint, start.y) !== null) return [waypoint];
    const cells = findPath(start, goal, (cell) => this.grid.neighbours(cell));
    if (cells === null) return [waypoint];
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
