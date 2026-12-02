import { Gear } from './classOutfits.js';
import { HAND_Y, Joint, Surface, part } from './avatarSkeleton.js';

export const MUZZLE_PARTS = Object.freeze(['staff-orb', 'staff-leaves', 'bow-grip']);

const WOOD_COLOR = 0x7a5232;
const DARK_WOOD_COLOR = 0x4f3520;
const STEEL_COLOR = 0xc7ccd4;
const STRING_COLOR = 0xe8e0d0;
const LEATHER_COLOR = 0x6b4426;

const STAFF_TILT = 0.25;
const SWORD_TILT = -0.35;
const BOW_TILT = -0.6;
const AXE_TILT = -0.35;
const BACK_Z = 0.16;

function acrossBack(point, tilt, distance) {
  return [point[0] + Math.cos(tilt) * distance, point[1] + Math.sin(tilt) * distance, point[2]];
}

function alongBack(center, tilt, distance) {
  return [center[0] - Math.sin(tilt) * distance, center[1] + Math.cos(tilt) * distance, center[2]];
}

const STAFF_CENTER = Object.freeze([0.08, 1.05, BACK_Z]);
const SWORD_CENTER = Object.freeze([0.1, 1.0, 0.15]);
const BOW_CENTER = Object.freeze([-0.02, 1.0, 0.17]);
const AXE_CENTER = Object.freeze([0.1, 1.0, 0.16]);

const WORN = Object.freeze({
  [Gear.QUIVER]: ({ outfit }) => [
    part('quiver', Joint.BODY, [0.14, 0.5, 0.14], [0.1, 1.1, 0.19], Surface.LEATHER, { base: outfit.secondary }, [0, 0, 0.35]),
    part('quiver-arrows', Joint.BODY, [0.12, 0.08, 0.12], [0.01, 1.37, 0.19], Surface.BONE, { base: STRING_COLOR }, [0, 0, 0.35]),
  ],
  [Gear.SHIELD]: ({ outfit }) => [
    part('shield', Joint.LEFT_ARM, [0.05, 0.5, 0.4], [-0.13, -0.4, 0], Surface.CLOTH, { base: outfit.trim }),
    part('shield-boss', Joint.LEFT_ARM, [0.03, 0.1, 0.1], [-0.17, -0.4, 0], Surface.METAL, { base: STEEL_COLOR }),
  ],
});

const IN_HAND = Object.freeze({
  [Gear.STAFF]: ({ outfit }) => [
    part('staff-pole', Joint.RIGHT_ARM, [0.06, 1.4, 0.06], [0, HAND_Y + 0.2, -0.13], Surface.WOOD, { base: WOOD_COLOR }),
    part('staff-orb', Joint.RIGHT_ARM, [0.14, 0.14, 0.14], [0, HAND_Y + 0.97, -0.13], Surface.GLOW, { base: outfit.trim }),
  ],
  [Gear.GNARLED_STAFF]: ({ outfit }) => [
    part('staff-pole', Joint.RIGHT_ARM, [0.07, 1.4, 0.07], [0, HAND_Y + 0.2, -0.13], Surface.WOOD, { base: DARK_WOOD_COLOR }),
    part('staff-knot', Joint.RIGHT_ARM, [0.16, 0.12, 0.16], [0, HAND_Y + 0.94, -0.13], Surface.WOOD, { base: DARK_WOOD_COLOR }),
    part('staff-leaves', Joint.RIGHT_ARM, [0.2, 0.1, 0.2], [0, HAND_Y + 1.03, -0.13], Surface.LEAF, { base: outfit.trim }),
  ],
  [Gear.BATTLEAXE]: () => [
    part('axe-handle', Joint.RIGHT_ARM, [0.05, 0.05, 0.72], [0, HAND_Y, -0.28], Surface.WOOD, { base: WOOD_COLOR }),
    part('axe-head', Joint.RIGHT_ARM, [0.07, 0.1, 0.1], [0, HAND_Y, -0.6], Surface.METAL, { base: STEEL_COLOR }),
    part('axe-blade-upper', Joint.RIGHT_ARM, [0.03, 0.2, 0.22], [0, HAND_Y + 0.14, -0.6], Surface.METAL, { base: STEEL_COLOR }),
    part('axe-blade-lower', Joint.RIGHT_ARM, [0.03, 0.2, 0.22], [0, HAND_Y - 0.14, -0.6], Surface.METAL, { base: STEEL_COLOR }),
  ],
  [Gear.BOW]: () => [
    part('bow-grip', Joint.RIGHT_ARM, [0.05, 0.16, 0.06], [0, HAND_Y, -0.15], Surface.LEATHER, { base: LEATHER_COLOR }),
    part('bow-upper', Joint.RIGHT_ARM, [0.04, 0.36, 0.05], [0, HAND_Y + 0.25, -0.12], Surface.WOOD, { base: WOOD_COLOR }, [0.3, 0, 0]),
    part('bow-lower', Joint.RIGHT_ARM, [0.04, 0.36, 0.05], [0, HAND_Y - 0.25, -0.12], Surface.WOOD, { base: WOOD_COLOR }, [-0.3, 0, 0]),
    part('bow-string', Joint.RIGHT_ARM, [0.01, 0.86, 0.01], [0, HAND_Y, -0.04], Surface.BONE, { base: STRING_COLOR }),
  ],
  [Gear.SWORD]: ({ outfit }) => [
    part('sword-grip', Joint.RIGHT_ARM, [0.05, 0.05, 0.14], [0, HAND_Y, -0.1], Surface.LEATHER, { base: LEATHER_COLOR }),
    part('sword-guard', Joint.RIGHT_ARM, [0.22, 0.05, 0.05], [0, HAND_Y, -0.19], Surface.METAL, { base: outfit.trim }),
    part('sword-blade', Joint.RIGHT_ARM, [0.06, 0.03, 0.62], [0, HAND_Y, -0.52], Surface.METAL, { base: STEEL_COLOR }),
  ],
});

const STAFF_ROTATION = Object.freeze([0, 0, STAFF_TILT]);
const SWORD_ROTATION = Object.freeze([0, 0, SWORD_TILT]);
const BOW_ROTATION = Object.freeze([0, 0, BOW_TILT]);
const AXE_ROTATION = Object.freeze([0, 0, AXE_TILT]);
const AXE_HEAD = alongBack(AXE_CENTER, AXE_TILT, 0.3);

const STOWED = Object.freeze({
  [Gear.STAFF]: ({ outfit }) => [
    part('staff-pole', Joint.BODY, [0.06, 1.4, 0.06], STAFF_CENTER, Surface.WOOD, { base: WOOD_COLOR }, STAFF_ROTATION),
    part('staff-orb', Joint.BODY, [0.14, 0.14, 0.14], alongBack(STAFF_CENTER, STAFF_TILT, 0.77), Surface.GLOW, { base: outfit.trim }, STAFF_ROTATION),
  ],
  [Gear.GNARLED_STAFF]: ({ outfit }) => [
    part('staff-pole', Joint.BODY, [0.07, 1.4, 0.07], STAFF_CENTER, Surface.WOOD, { base: DARK_WOOD_COLOR }, STAFF_ROTATION),
    part('staff-knot', Joint.BODY, [0.16, 0.12, 0.16], alongBack(STAFF_CENTER, STAFF_TILT, 0.74), Surface.WOOD, { base: DARK_WOOD_COLOR }, STAFF_ROTATION),
    part('staff-leaves', Joint.BODY, [0.2, 0.1, 0.2], alongBack(STAFF_CENTER, STAFF_TILT, 0.83), Surface.LEAF, { base: outfit.trim }, STAFF_ROTATION),
  ],
  [Gear.SWORD]: ({ outfit }) => [
    part('sword-blade', Joint.BODY, [0.06, 0.62, 0.03], SWORD_CENTER, Surface.METAL, { base: STEEL_COLOR }, SWORD_ROTATION),
    part('sword-guard', Joint.BODY, [0.22, 0.05, 0.05], alongBack(SWORD_CENTER, SWORD_TILT, 0.335), Surface.METAL, { base: outfit.trim }, SWORD_ROTATION),
    part('sword-grip', Joint.BODY, [0.05, 0.14, 0.05], alongBack(SWORD_CENTER, SWORD_TILT, 0.43), Surface.LEATHER, { base: LEATHER_COLOR }, SWORD_ROTATION),
  ],
  [Gear.BATTLEAXE]: () => [
    part('axe-handle', Joint.BODY, [0.05, 0.72, 0.05], AXE_CENTER, Surface.WOOD, { base: WOOD_COLOR }, AXE_ROTATION),
    part('axe-head', Joint.BODY, [0.1, 0.1, 0.07], AXE_HEAD, Surface.METAL, { base: STEEL_COLOR }, AXE_ROTATION),
    part('axe-blade-upper', Joint.BODY, [0.2, 0.22, 0.03], acrossBack(AXE_HEAD, AXE_TILT, 0.14), Surface.METAL, { base: STEEL_COLOR }, AXE_ROTATION),
    part('axe-blade-lower', Joint.BODY, [0.2, 0.22, 0.03], acrossBack(AXE_HEAD, AXE_TILT, -0.14), Surface.METAL, { base: STEEL_COLOR }, AXE_ROTATION),
  ],
  [Gear.BOW]: () => [
    part('bow-grip', Joint.BODY, [0.05, 0.16, 0.06], BOW_CENTER, Surface.LEATHER, { base: LEATHER_COLOR }, BOW_ROTATION),
    part('bow-upper', Joint.BODY, [0.04, 0.36, 0.05], alongBack(BOW_CENTER, BOW_TILT, 0.25), Surface.WOOD, { base: WOOD_COLOR }, BOW_ROTATION),
    part('bow-lower', Joint.BODY, [0.04, 0.36, 0.05], alongBack(BOW_CENTER, BOW_TILT, -0.25), Surface.WOOD, { base: WOOD_COLOR }, BOW_ROTATION),
    part('bow-string', Joint.BODY, [0.01, 0.86, 0.01], [BOW_CENTER[0], BOW_CENTER[1], BOW_CENTER[2] + 0.06], Surface.BONE, { base: STRING_COLOR }, BOW_ROTATION),
  ],
});

export function gearParts(look, { held, stowed }) {
  return [
    ...look.gear.flatMap((gear) => WORN[gear](look)),
    ...(held === null ? [] : IN_HAND[held](look)),
    ...stowed.flatMap((gear) => STOWED[gear](look)),
  ];
}
