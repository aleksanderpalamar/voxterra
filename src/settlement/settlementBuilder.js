import { SocietyAtlas } from '../society/societyAtlas.js';
import { regionOf } from '../society/regions.js';
import { planSettlement } from './settlementLayout.js';
import { plazaCompanions } from '../society/companions.js';
import { bondBetween } from '../society/npcBonds.js';
import { SettlementStamper } from './settlementStamper.js';

export const FLORA_CLEARANCE = 4;

function within(bounds, x, z, margin) {
  return x >= bounds.minX - margin && x <= bounds.maxX + margin && z >= bounds.minZ - margin && z <= bounds.maxZ + margin;
}

function intersects(bounds, area) {
  return bounds.minX <= area.maxX && bounds.maxX >= area.minX && bounds.minZ <= area.maxZ && bounds.maxZ >= area.minZ;
}

export class SettlementBuilder {
  constructor(seed, inspector, worldHeight) {
    this.seed = seed;
    this.inspector = inspector;
    this.worldHeight = worldHeight;
    this.atlas = new SocietyAtlas(seed, inspector);
    this.stamper = new SettlementStamper((x, z) => inspector.columnAt(x, z));
    this.plans = new Map();
  }

  plan(settlement) {
    if (!this.plans.has(settlement.id)) {
      const layout = planSettlement(this.seed, settlement, this.inspector, this.worldHeight);
      this.plans.set(settlement.id, Object.freeze({ ...layout, companions: this.companionsOf(settlement) }));
    }
    return this.plans.get(settlement.id);
  }

  companionsOf(settlement) {
    return plazaCompanions(this.atlas.residents(settlement), (first, second) => bondBetween(this.seed, settlement, first, second));
  }

  plansAround(x, z) {
    const { regionX, regionZ } = regionOf(x, z);
    return this.atlas.region(regionX, regionZ).settlements.map((settlement) => this.plan(settlement));
  }

  isCleared(x, z, margin = FLORA_CLEARANCE) {
    return this.plansAround(x, z).some((plan) => within(plan.bounds, x, z, margin));
  }

  stamp(chunk, size) {
    const area = { minX: chunk.originX, minZ: chunk.originZ, maxX: chunk.originX + size - 1, maxZ: chunk.originZ + size - 1 };
    this.plansAround(chunk.originX, chunk.originZ)
      .filter((plan) => intersects(plan.bounds, area))
      .forEach((plan) => this.stamper.stamp(chunk, plan));
  }
}
