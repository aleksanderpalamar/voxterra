import { BuildingKind } from '../settlement/architectureStyles.js';
import { PROFESSIONS, Profession } from '../society/professions.js';
import { hashText } from '../society/seeding.js';
import { Species } from '../character/species.js';
import { CULTURES } from '../society/cultures.js';
import { isFurnished } from '../settlement/furniture.js';
import { Place } from './schedule.js';
import { isInWellHazard } from './plazaSafety.js';

const PLAZA_RADII = Object.freeze([4, 8]);
const PLAZA_SPREAD = 7;
const OUTDOOR_TRIES = 8;
const BUILDING_MARGIN = 1;
const SLOTS_PER_HOUR = 2;
const SPECIES_ORDER = Object.freeze(Object.values(Species));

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

function plazaSpots(plan) {
  const center = wellCenter(plan);
  const [inner, outer] = PLAZA_RADII;
  const spots = [];
  for (let dz = -outer; dz <= outer; dz += 1) {
    for (let dx = -outer; dx <= outer; dx += 1) {
      const distance = Math.hypot(dx, dz);
      if (distance >= inner && distance <= outer) spots.push({ x: center.x + dx, z: center.z + dz, angle: Math.atan2(dz, dx), distance });
    }
  }
  return spots.sort((a, b) => a.angle - b.angle || a.distance - b.distance);
}

function isPlazaSpotFree(plan, spot) {
  const lamp = (plan.lamps ?? []).some(({ x, z }) => Math.abs(x - spot.x) <= 1 && Math.abs(z - spot.z) <= 1);
  return !lamp && !insideAnyBuilding(plan, spot.x, spot.z) && !isInWellHazard(plan, spot.x + 0.5, spot.z + 0.5);
}

const freeSpotCache = new WeakMap();

function freePlazaSpots(plan) {
  if (!freeSpotCache.has(plan)) {
    const all = plazaSpots(plan);
    const free = all.filter((spot) => isPlazaSpotFree(plan, spot));
    freeSpotCache.set(plan, free.length > 0 ? free : all);
  }
  return freeSpotCache.get(plan);
}

function commonSpecies(plan) {
  const weights = CULTURES[plan.culture]?.species;
  return weights === undefined ? SPECIES_ORDER : SPECIES_ORDER.filter((species) => weights[species] > 1);
}

function circleOf(plan, npc, spots) {
  const common = commonSpecies(plan);
  const rank = common.indexOf(npc.species);
  const slot = rank === -1 ? SPECIES_ORDER.indexOf(npc.species) % common.length : rank;
  const sector = Math.max(1, Math.floor(spots.length / common.length));
  return slot * sector + (npc.index % sector);
}

function nearestOther(spots, spot) {
  return spots.reduce((best, other) => (other !== spot && (best === null || Math.hypot(other.x - spot.x, other.z - spot.z) < Math.hypot(best.x - spot.x, best.z - spot.z)) ? other : best), null);
}

function meetingSpot(plan, npc, hour, spots) {
  const partner = plan.companions?.get(npc.index);
  if (partner === undefined || spots.length < 2) return null;
  const [first, second] = npc.index < partner ? [npc.index, partner] : [partner, npc.index];
  const slot = Math.floor(hour * SLOTS_PER_HOUR);
  if ((slot + first) % 2 !== 0) return null;
  const spot = spots[(first * 31 + second * 17 + slot * PLAZA_SPREAD) % spots.length];
  return npc.index === first ? spot : nearestOther(spots, spot);
}

function plazaPoint(plan, npc, hour) {
  const spots = freePlazaSpots(plan);
  const meeting = meetingSpot(plan, npc, hour, spots);
  if (meeting !== null) return outdoorPoint(meeting.x, meeting.z);
  const spot = spots[(circleOf(plan, npc, spots) + Math.floor(hour * SLOTS_PER_HOUR) * PLAZA_SPREAD) % spots.length];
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

function viaPatrolHub(plan, point) {
  return Object.freeze({ ...point, via: plan.patrolHub });
}

function patrolTargets(plan) {
  const stops = plan.patrol.map(({ x, z }) => viaPatrolHub(plan, outdoorPoint(x, z)));
  const post = guardPostOf(plan);
  return post === null ? stops : [...stops, viaPatrolHub(plan, indoorPoint(post, 0))];
}

function perimeterPoints(plan, npc, hour) {
  const targets = patrolTargets(plan);
  const first = (Math.floor(hour * SLOTS_PER_HOUR) + npc.index) % Math.max(1, targets.length);
  return targets.map((_, offset) => targets[(first + offset) % targets.length]);
}

function perimeterPoint(plan, npc, hour) {
  return perimeterPoints(plan, npc, hour)[0] ?? plazaPoint(plan, npc, hour);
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

export function placeCandidates(plan, npc, place, hour) {
  const patrol = place === Place.PERIMETER ? perimeterPoints(plan, npc, hour) : [];
  return patrol.length > 0 ? patrol : [placePoint(plan, npc, place, hour)];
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
