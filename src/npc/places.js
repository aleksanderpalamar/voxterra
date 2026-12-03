import { BuildingKind } from '../settlement/architectureStyles.js';
import { PROFESSIONS, Profession } from '../society/professions.js';
import { hashText } from '../society/seeding.js';
import { isFurnished } from '../settlement/furniture.js';
import { Place } from './schedule.js';
import { isInWellHazard } from './plazaSafety.js';

const PLAZA_RINGS = Object.freeze([4.5, 6, 7.5]);
const PLAZA_SPOTS_PER_RING = 20;
const PLAZA_SPREAD = 7;
const PERIMETER_MARGIN = 2;
const OUTDOOR_TRIES = 8;
const BUILDING_MARGIN = 1;
const SLOTS_PER_HOUR = 2;

function interiorCells(building) {
  const cells = [];
  for (let lz = 1; lz < building.depth - 1; lz += 1) {
    for (let lx = 1; lx < building.width - 1; lx += 1) if (!isFurnished(building, lx, lz)) cells.push([lx, lz]);
  }
  return cells;
}

function indoorPoint(building, slot) {
  const cells = interiorCells(building);
  const [lx, lz] = cells[(slot * 4 + 1) % cells.length];
  return Object.freeze({
    x: building.minX + lx + 0.5,
    z: building.minZ + lz + 0.5,
    y: building.padY + building.style.raise + 1,
    building,
  });
}

function outdoorPoint(x, z) {
  return Object.freeze({ x: x + 0.5, z: z + 0.5, y: null, building: null });
}

export function homeOf(plan, npc) {
  return plan.buildings.find((building) => building.household === npc.household)
    ?? plan.buildings.find((building) => building.kind === BuildingKind.HALL)
    ?? null;
}

function shrineOf(plan) {
  return plan.buildings.find((building) => building.kind === BuildingKind.SHRINE) ?? null;
}

function workplaceBuildingOf(plan, npc) {
  const { activity } = PROFESSIONS[npc.profession];
  if (activity === null) return null;
  return plan.buildings.find((building) => building.activity === activity) ?? null;
}

function guardPostOf(plan) {
  return plan.buildings.find((building) => building.kind === BuildingKind.GUARD_POST) ?? null;
}

function insideAnyBuilding(plan, x, z) {
  return plan.buildings.some((b) => x >= b.minX - BUILDING_MARGIN && z >= b.minZ - BUILDING_MARGIN
    && x < b.minX + b.width + BUILDING_MARGIN && z < b.minZ + b.depth + BUILDING_MARGIN);
}

function wellCenter(plan) {
  return { x: plan.well.minX + 1, z: plan.well.minZ + 1 };
}

function ringPoint(center, angle, radius) {
  return { x: Math.round(center.x + Math.cos(angle) * radius), z: Math.round(center.z + Math.sin(angle) * radius) };
}

function plazaSpot(plan, slot) {
  const spots = PLAZA_SPOTS_PER_RING * PLAZA_RINGS.length;
  const index = slot % spots;
  const radius = PLAZA_RINGS[Math.floor(index / PLAZA_SPOTS_PER_RING)];
  const angle = ((index % PLAZA_SPOTS_PER_RING) / PLAZA_SPOTS_PER_RING) * Math.PI * 2;
  return ringPoint(wellCenter(plan), angle, radius);
}

function plazaPoint(plan, npc, hour) {
  const first = npc.index * PLAZA_SPREAD + Math.floor(hour * SLOTS_PER_HOUR);
  const spots = PLAZA_SPOTS_PER_RING * PLAZA_RINGS.length;
  for (let attempt = 0; attempt < spots; attempt += 1) {
    const spot = plazaSpot(plan, first + attempt);
    if (!insideAnyBuilding(plan, spot.x, spot.z) && !isInWellHazard(plan, spot.x + 0.5, spot.z + 0.5)) return outdoorPoint(spot.x, spot.z);
  }
  const spot = plazaSpot(plan, first);
  return outdoorPoint(spot.x, spot.z);
}

function fieldPoint(plan, npc, hour) {
  const { bounds } = plan;
  const center = wellCenter(plan);
  const reach = Math.max(4, Math.min(bounds.maxX - center.x, center.x - bounds.minX, bounds.maxZ - center.z, center.z - bounds.minZ) - 1);
  const seed = hashText(npc.id);
  for (let attempt = 0; attempt < OUTDOOR_TRIES; attempt += 1) {
    const spot = ringPoint(center, ((seed + attempt * 47) % 360) * (Math.PI / 180), reach);
    if (!insideAnyBuilding(plan, spot.x, spot.z)) return outdoorPoint(spot.x, spot.z);
  }
  return plazaPoint(plan, npc, hour);
}

function perimeterPoint(plan, npc, hour) {
  const { minX, minZ, maxX, maxZ } = plan.bounds;
  const corners = [[minX, minZ], [maxX, minZ], [maxX, maxZ], [minX, maxZ]]
    .map(([x, z]) => [x + Math.sign(x - minX - 0.5) * PERIMETER_MARGIN, z + Math.sign(z - minZ - 0.5) * PERIMETER_MARGIN]);
  const post = guardPostOf(plan);
  const stops = post === null ? corners.length : corners.length + 1;
  const stop = (Math.floor(hour * SLOTS_PER_HOUR) + npc.index) % stops;
  if (stop === corners.length) return indoorPoint(post, 0);
  const [x, z] = corners[stop];
  return outdoorPoint(x, z);
}

function workplacePoint(plan, npc, hour) {
  if (npc.profession === Profession.PRIEST) {
    const shrine = shrineOf(plan);
    if (shrine !== null) return indoorPoint(shrine, npc.index);
  }
  const workplace = workplaceBuildingOf(plan, npc);
  if (workplace !== null) return indoorPoint(workplace, npc.index);
  if (npc.profession === Profession.MERCHANT) return plazaPoint(plan, npc, Math.floor(hour / 6) * 6);
  return fieldPoint(plan, npc, hour);
}

export function placePoint(plan, npc, place, hour) {
  if (place === Place.HOME) {
    const home = homeOf(plan, npc);
    return home === null ? plazaPoint(plan, npc, hour) : indoorPoint(home, npc.index);
  }
  if (place === Place.WORKPLACE) return workplacePoint(plan, npc, hour);
  if (place === Place.PERIMETER) return perimeterPoint(plan, npc, hour);
  return plazaPoint(plan, npc, hour);
}
