export function buildingContaining(plans, x, z) {
  for (const plan of plans) {
    const building = plan.buildings.find((candidate) => x >= candidate.minX && z >= candidate.minZ
      && x < candidate.minX + candidate.width && z < candidate.minZ + candidate.depth);
    if (building !== undefined) return { plan, building };
  }
  return null;
}
