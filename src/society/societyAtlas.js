import { foundSettlement, parseSettlementId } from './settlements.js';
import { formFaction } from './factions.js';
import { initialRelation } from './initialRelations.js';
import { generateNpc } from './npcIdentity.js';
import { bondsOf } from './npcBonds.js';
import { neighbourRegions, regionId, regionOf, siteCells } from './regions.js';
import { surveySite } from './siteSurvey.js';

function groupByCulture(settlements) {
  const groups = new Map();
  settlements.forEach((settlement) => groups.set(settlement.culture, [...(groups.get(settlement.culture) ?? []), settlement]));
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export class SocietyAtlas {
  constructor(seed, inspector) {
    this.seed = seed;
    this.inspector = inspector;
    this.regions = new Map();
  }

  region(regionX, regionZ) {
    const id = regionId(regionX, regionZ);
    if (!this.regions.has(id)) this.regions.set(id, this.generateRegion(regionX, regionZ));
    return this.regions.get(id);
  }

  regionAt(x, z) {
    const { regionX, regionZ } = regionOf(x, z);
    return this.region(regionX, regionZ);
  }

  generateRegion(regionX, regionZ) {
    const region = { regionX, regionZ };
    const settlements = siteCells(regionX, regionZ)
      .map((cell) => ({ cell, site: surveySite(this.seed, this.inspector, region, cell) }))
      .filter(({ site }) => site !== null)
      .map(({ cell, site }) => foundSettlement(this.seed, region, cell, site));
    const factions = groupByCulture(settlements).map(([culture, members]) => formFaction(this.seed, region, culture, members));
    return Object.freeze({ id: regionId(regionX, regionZ), regionX, regionZ, settlements: Object.freeze(settlements), factions: Object.freeze(factions) });
  }

  settlement(id) {
    const parsed = parseSettlementId(id);
    if (parsed === null) return null;
    return this.region(parsed.regionX, parsed.regionZ).settlements.find((settlement) => settlement.id === id) ?? null;
  }

  faction(settlement) {
    return this.region(settlement.regionX, settlement.regionZ).factions.find((faction) => faction.id === settlement.factionId);
  }

  resident(settlement, index) {
    if (!Number.isInteger(index) || index < 0 || index >= settlement.population) return null;
    return generateNpc(this.seed, settlement, index);
  }

  residents(settlement) {
    return Array.from({ length: settlement.population }, (_, index) => generateNpc(this.seed, settlement, index));
  }

  bonds(settlement, index) {
    return bondsOf(this.seed, settlement, index);
  }

  nearestSettlement(x, z) {
    const { regionX, regionZ } = regionOf(x, z);
    const nearby = [{ regionX, regionZ }, ...neighbourRegions(regionX, regionZ)];
    const candidates = nearby.flatMap((entry) => this.region(entry.regionX, entry.regionZ).settlements);
    if (candidates.length === 0) return null;
    const distance = (settlement) => Math.hypot(settlement.position.x - x, settlement.position.z - z);
    return candidates.reduce((best, settlement) => (distance(settlement) < distance(best) ? settlement : best));
  }

  factionById(id) {
    const [, regionX, regionZ] = String(id).split(':');
    const x = Number(regionX);
    const z = Number(regionZ);
    if (!Number.isInteger(x) || !Number.isInteger(z)) return null;
    return this.region(x, z).factions.find((faction) => faction.id === id) ?? null;
  }

  neighbourFactions(regionX, regionZ) {
    const nearby = [{ regionX, regionZ }, ...neighbourRegions(regionX, regionZ)];
    return nearby.flatMap((entry) => this.region(entry.regionX, entry.regionZ).factions);
  }

  seedRelations(relations, regionX, regionZ) {
    const local = this.region(regionX, regionZ).factions;
    const nearby = this.neighbourFactions(regionX, regionZ);
    local.forEach((faction) => nearby
      .filter((other) => other.id !== faction.id && !relations.has(faction.id, other.id))
      .forEach((other) => relations.establish(faction.id, other.id, initialRelation(this.seed, faction, other))));
    return relations;
  }
}
