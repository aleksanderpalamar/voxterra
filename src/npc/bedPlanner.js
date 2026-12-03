import { bedAssignments, isBedOccupied } from './bedtime.js';

export class BedPlanner {
  constructor(isBedUsable) {
    this.isBedUsable = isBedUsable;
    this.assignments = new Map();
  }

  register(plan, residents) {
    if (!this.assignments.has(plan.settlementId)) this.assignments.set(plan.settlementId, bedAssignments(plan, residents));
  }

  bedFor(settlementId, npcId, obstacles) {
    const assigned = this.assignments.get(settlementId)?.get(npcId);
    if (assigned === undefined) return null;
    if (!this.isBedUsable(assigned.bed) || isBedOccupied(assigned.bed, obstacles)) return null;
    return assigned;
  }
}
