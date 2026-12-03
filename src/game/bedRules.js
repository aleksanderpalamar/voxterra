import { BedOwnership } from '../survival/bedOwnership.js';
import { bedsNear } from '../survival/restSites.js';
import { BedAccess, bedAccess } from '../survival/sleep.js';
import { isResidentBed } from '../settlement/residentBeds.js';
import { bedAnchor, bedPartOf } from '../world/beds.js';
import { isLodgedAt } from './townSession.js';

export function createBedRules({ ownership, builder, memory, clock, getBlock }) {
  const town = { memory, clock, builder };
  const accessAt = (position) => {
    const block = getBlock(position.x, position.y, position.z);
    const anchor = bedAnchor(block, position);
    if (anchor === null) return null;
    return bedAccess({
      ownedByPlayer: ownership.owns(anchor),
      residentBed: isResidentBed(builder.plansAround(anchor.x, anchor.z), anchor, bedPartOf(block).facing),
      lodged: isLodgedAt(town, position),
    });
  };
  const shelters = (position) => isLodgedAt(town, position)
    || bedsNear(getBlock, position).some((bed) => accessAt(bed) === BedAccess.OWN);
  return Object.freeze({ accessAt, shelters });
}

export function createBedOwnership({ saved, autosave }) {
  const ownership = BedOwnership.fromJSON(saved?.beds?.owned ?? null);
  autosave.setBedsSource(() => ({ owned: ownership.toJSON() }));
  return ownership;
}
