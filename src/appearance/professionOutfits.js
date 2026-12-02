import { Profession } from '../society/professions.js';
import { lookOf } from './appearance.js';
import { Gear, Headwear } from './classOutfits.js';

function outfit(primary, secondary, trim, headwear = Headwear.NONE, gear = []) {
  return Object.freeze({ outfit: Object.freeze({ primary, secondary, trim }), headwear, gear: Object.freeze(gear) });
}

export const PROFESSION_OUTFITS = Object.freeze({
  [Profession.LEADER]: outfit(0x7a2f3a, 0x3d2a24, 0xd8b04a),
  [Profession.GUARD]: outfit(0x8a9099, 0x4a4e56, 0x2f4f8a, Headwear.NONE, [Gear.SHIELD]),
  [Profession.PRIEST]: outfit(0xe8e2d0, 0x9c8f6e, 0xd8b04a, Headwear.HOOD),
  [Profession.FARMER]: outfit(0x9a7b4f, 0x5e4a30, 0x6f8f3a),
  [Profession.HERDER]: outfit(0x8b6b45, 0x4f3c28, 0xb59b6a),
  [Profession.WOODCUTTER]: outfit(0x7d3b2b, 0x4a3426, 0x3f5d36),
  [Profession.MINER]: outfit(0x5a5a5e, 0x3a3230, 0xb07a3a),
  [Profession.FISHER]: outfit(0x3f6f8a, 0x4a4036, 0xc9c09a),
  [Profession.HUNTER]: outfit(0x3f5d36, 0x5e4128, 0x8a6a3e, Headwear.HOOD, [Gear.QUIVER]),
  [Profession.FORAGER]: outfit(0x6b7f3a, 0x5a4a30, 0x9cbf5a, Headwear.LEAF_CROWN),
  [Profession.ARTISAN]: outfit(0x6e4a7a, 0x3e3346, 0xc28a4a),
  [Profession.MERCHANT]: outfit(0x2f6f63, 0x4a3a2a, 0xd8b04a),
});

export function residentLook(npc) {
  return lookOf(npc, PROFESSION_OUTFITS[npc.profession]);
}
