import { CharacterClass } from '../character/classes.js';

export const Headwear = Object.freeze({
  POINTED_HAT: 'pointed-hat',
  LEAF_CROWN: 'leaf-crown',
  HOOD: 'hood',
  NONE: 'none',
});

export const Gear = Object.freeze({
  STAFF: 'staff',
  GNARLED_STAFF: 'gnarled-staff',
  BOW: 'bow',
  QUIVER: 'quiver',
  SWORD: 'sword',
  SHIELD: 'shield',
});

export const CLASS_OUTFITS = Object.freeze({
  [CharacterClass.WIZARD]: Object.freeze({
    outfit: Object.freeze({ primary: 0x2e3f8f, secondary: 0x1f2a5e, trim: 0xd8b04a }),
    headwear: Headwear.POINTED_HAT,
  }),
  [CharacterClass.DRUID]: Object.freeze({
    outfit: Object.freeze({ primary: 0x5b6b2f, secondary: 0x6b4a2b, trim: 0x9cbf5a }),
    headwear: Headwear.LEAF_CROWN,
  }),
  [CharacterClass.RANGER]: Object.freeze({
    outfit: Object.freeze({ primary: 0x3f5d36, secondary: 0x5e4128, trim: 0x8a6a3e }),
    headwear: Headwear.HOOD,
  }),
  [CharacterClass.FIGHTER]: Object.freeze({
    outfit: Object.freeze({ primary: 0x8a9099, secondary: 0x4a4e56, trim: 0xa33b32 }),
    headwear: Headwear.NONE,
  }),
});

export const SUBCLASS_GEAR = Object.freeze({
  evoker: Object.freeze([Gear.STAFF]),
  'circle-of-the-land': Object.freeze([Gear.GNARLED_STAFF]),
  hunter: Object.freeze([Gear.BOW, Gear.QUIVER]),
  champion: Object.freeze([Gear.SWORD, Gear.SHIELD]),
});
