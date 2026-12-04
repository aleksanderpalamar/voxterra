import { Biome } from '../world/biomes.js';
import { SEA_LEVEL } from '../world/terrainShape.js';
import { HOUSEHOLD_SIZE } from '../society/npcIdentity.js';
import { PRIEST_POPULATION } from '../society/professions.js';
import { Salt, seededRandom } from '../society/seeding.js';
import { ARCHITECTURE_STYLES, BuildingKind, styleFor } from './architectureStyles.js';
import { Activity } from '../society/economy.js';
import { Side, buildingTop } from './buildingShape.js';
import { doorstep, entranceCells, pathCells } from './settlementPaths.js';
import { fallbackOffsets, isLotFree } from './fallbackLots.js';
import { lampPosts } from './lamps.js';
import { patrolHub, patrolPostRoute, patrolStops } from './patrolRoute.js';
import { isDryLand } from '../world/dryLand.js';

export const LOT_SPACING = 10;
export const MAX_RINGS = 3;
export const WELL_SIZE = 3;
const HEADROOM = 2;

function ringSlots(ring) {
  const slots = [];
  for (let i = -ring; i <= ring; i += 1) {
    for (let j = -ring; j <= ring; j += 1) if (Math.max(Math.abs(i), Math.abs(j)) === ring) slots.push([i, j]);
  }
  return slots;
}

function shuffled(random, items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function doorFacing(dx, dz) {
  if (Math.abs(dx) >= Math.abs(dz)) return dx > 0 ? Side.WEST : Side.EAST;
  return dz > 0 ? Side.NORTH : Side.SOUTH;
}

const WORKPLACE_KINDS = Object.freeze({
  [Activity.FARMING]: BuildingKind.BARN,
  [Activity.HERDING]: BuildingKind.PEN,
  [Activity.LOGGING]: BuildingKind.WORKSHOP,
  [Activity.MINING]: BuildingKind.WORKSHOP,
  [Activity.CRAFTING]: BuildingKind.WORKSHOP,
  [Activity.TRADE]: BuildingKind.SHOP,
  [Activity.FISHING]: BuildingKind.SHED,
  [Activity.HUNTING]: BuildingKind.SHED,
  [Activity.GATHERING]: BuildingKind.SHED,
});

const GROUNDS = Object.freeze({
  [Activity.FARMING]: BuildingKind.FIELD,
});

function workplaces(activities) {
  return activities.flatMap((activity) => {
    const workplace = { kind: WORKPLACE_KINDS[activity], household: null, activity };
    const ground = GROUNDS[activity];
    return ground === undefined ? [workplace] : [workplace, { kind: ground, household: null }];
  });
}

export function buildingRoster(settlement) {
  const households = Math.ceil(settlement.population / HOUSEHOLD_SIZE);
  const roster = [{ kind: BuildingKind.HALL, household: 0 }];
  if (settlement.population >= PRIEST_POPULATION) roster.push({ kind: BuildingKind.SHRINE, household: null });
  roster.push({ kind: BuildingKind.GUARD_POST, household: null }, ...workplaces(settlement.activities));
  for (let household = 1; household < households; household += 1) roster.push({ kind: BuildingKind.HOUSE, household });
  if (!roster.some((entry) => entry.kind === BuildingKind.PEN)) roster.push({ kind: BuildingKind.PEN, household: null });
  return roster;
}

function footprintCorners({ minX, minZ, width, depth }) {
  return [[minX, minZ], [minX + width - 1, minZ], [minX, minZ + depth - 1], [minX + width - 1, minZ + depth - 1]];
}

function isBuildable(column) {
  return column.surfaceY > SEA_LEVEL && column.biome !== Biome.OCEAN;
}

function settleOnTerrain(inspector, draft, worldHeight) {
  const center = inspector.columnAt(draft.minX + Math.floor(draft.width / 2), draft.minZ + Math.floor(draft.depth / 2));
  const columns = [center, ...footprintCorners(draft).map(([x, z]) => inspector.columnAt(x, z))];
  if (!columns.every(isBuildable)) return null;
  const heights = columns.map((column) => column.surfaceY);
  if (Math.max(...heights) - Math.min(...heights) > draft.style.slopeTolerance) return null;
  if (center.surfaceY + buildingTop(draft) + HEADROOM >= worldHeight) return null;
  return Object.freeze({ ...draft, padY: center.surfaceY });
}

function draftAt(settlement, entry, slot, baseStyle) {
  return draftAtOffset(settlement, entry, [slot[0] * LOT_SPACING, slot[1] * LOT_SPACING], baseStyle);
}

function draftAtOffset(settlement, entry, [offsetX, offsetZ], baseStyle) {
  const style = styleFor(baseStyle, entry.kind);
  const [width, depth] = style.sizes[entry.kind];
  const centerX = settlement.position.x + offsetX;
  const centerZ = settlement.position.z + offsetZ;
  return {
    ...entry,
    style,
    width,
    depth,
    minX: centerX - Math.floor(width / 2),
    minZ: centerZ - Math.floor(depth / 2),
    door: doorFacing(offsetX, offsetZ),
  };
}

function placeBuildings(settlement, inspector, worldHeight, random) {
  const style = ARCHITECTURE_STYLES[settlement.architecture];
  const pending = buildingRoster(settlement);
  const placed = [];
  for (let ring = 1; ring <= MAX_RINGS && pending.length > 0; ring += 1) {
    for (const slot of shuffled(random, ringSlots(ring))) {
      if (pending.length === 0) break;
      const building = settleOnTerrain(inspector, draftAt(settlement, pending[0], slot, style), worldHeight);
      if (building === null) continue;
      placed.push(building);
      pending.shift();
    }
  }
  const pen = pending.find((entry) => entry.kind === BuildingKind.PEN);
  const fallback = pen === undefined ? null : fallbackLot(settlement, inspector, worldHeight, pen, placed);
  return fallback === null ? placed : [...placed, fallback];
}

function wellRectOf(settlement) {
  return { minX: settlement.position.x - 1, minZ: settlement.position.z - 1, width: WELL_SIZE, depth: WELL_SIZE };
}

function hasOpenDoorstep(inspector, building, occupied) {
  const [x, z] = doorstep(building);
  const free = occupied.every((rect) => x < rect.minX || z < rect.minZ || x >= rect.minX + rect.width || z >= rect.minZ + rect.depth);
  return free && Math.abs(inspector.columnAt(x, z).surfaceY - building.padY) <= 1;
}

function fallbackLot(settlement, inspector, worldHeight, entry, placed) {
  const style = ARCHITECTURE_STYLES[settlement.architecture];
  const occupied = [...placed, wellRectOf(settlement)];
  for (const offset of fallbackOffsets()) {
    const draft = draftAtOffset(settlement, entry, offset, style);
    if (!isLotFree(draft, occupied)) continue;
    const building = settleOnTerrain(inspector, draft, worldHeight);
    if (building !== null && hasOpenDoorstep(inspector, building, occupied)) return building;
  }
  return null;
}

function wellOf(settlement, inspector) {
  const { x, z } = settlement.position;
  const column = inspector.columnAt(x, z);
  return Object.freeze({ minX: x - 1, minZ: z - 1, padY: column.surfaceY });
}

function boundsOf(settlement, buildings) {
  const rects = [...buildings, { minX: settlement.position.x - 1, minZ: settlement.position.z - 1, width: WELL_SIZE, depth: WELL_SIZE }];
  return Object.freeze({
    minX: Math.min(...rects.map((rect) => rect.minX)),
    minZ: Math.min(...rects.map((rect) => rect.minZ)),
    maxX: Math.max(...rects.map((rect) => rect.minX + rect.width - 1)),
    maxZ: Math.max(...rects.map((rect) => rect.minZ + rect.depth - 1)),
  });
}

export function planSettlement(seed, settlement, inspector, worldHeight) {
  const random = seededRandom(seed, Salt.LAYOUT, settlement.regionX, settlement.regionZ, settlement.cellIndex);
  const buildings = placeBuildings(settlement, inspector, worldHeight, random);
  const well = wellOf(settlement, inspector);
  const wellRect = { ...well, width: WELL_SIZE, depth: WELL_SIZE };
  const columnAt = (x, z) => inspector.columnAt(x, z);
  const entrances = Object.freeze(buildings.flatMap((building) => entranceCells(building, columnAt, [...buildings, wellRect])));
  const paths = pathCells(settlement.position, buildings, wellRect);
  const bounds = boundsOf(settlement, buildings);
  const hub = patrolHub(well);
  const isDry = (x, z) => isDryLand(columnAt(x, z));
  const patrol = patrolStops({ bounds, hub, buildings }, isDry);
  const post = buildings.find((building) => building.kind === BuildingKind.GUARD_POST) ?? null;
  const patrolPost = patrolPostRoute({ hub, post, bounds, buildings, wellRect }, isDry);
  return Object.freeze({
    settlementId: settlement.id,
    style: ARCHITECTURE_STYLES[settlement.architecture],
    buildings: Object.freeze(buildings),
    well,
    entrances,
    paths,
    lamps: lampPosts({ center: settlement.position, buildings, wellRect, paths, entrances }, columnAt),
    bounds,
    patrolHub: hub,
    patrol: Object.freeze(patrol),
    patrolPost,
  });
}
