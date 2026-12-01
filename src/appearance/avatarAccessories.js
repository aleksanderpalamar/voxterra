import { Feature } from './appearance.js';
import { Gear, Headwear } from './classOutfits.js';
import { HAND_Y, Joint, Surface, part } from './avatarSkeleton.js';

const WOOD_COLOR = 0x7a5232;
const DARK_WOOD_COLOR = 0x4f3520;
const STEEL_COLOR = 0xc7ccd4;
const BONE_COLOR = 0xf2ead8;
const STRING_COLOR = 0xe8e0d0;
const LEATHER_COLOR = 0x6b4426;

const EAR_OFFSET = 0.25;
const EAR_OFFSET_THROUGH_HOOD = 0.3;

function earOffset(look) {
  return look.headwear === Headwear.HOOD ? EAR_OFFSET_THROUGH_HOOD : EAR_OFFSET;
}

const FEATURE_PARTS = Object.freeze({
  [Feature.POINTED_EARS]: (look) => [
    part('left-ear', Joint.HEAD, [0.05, 0.16, 0.08], [-earOffset(look), 0.27, 0.02], Surface.SKIN, { base: look.skin }, [0, 0, 0.35]),
    part('right-ear', Joint.HEAD, [0.05, 0.16, 0.08], [earOffset(look), 0.27, 0.02], Surface.SKIN, { base: look.skin }, [0, 0, -0.35]),
  ],
  [Feature.TUSKS]: () => [
    part('left-tusk', Joint.HEAD, [0.045, 0.08, 0.04], [-0.09, 0.07, -0.235], Surface.BONE, { base: BONE_COLOR }),
    part('right-tusk', Joint.HEAD, [0.045, 0.08, 0.04], [0.09, 0.07, -0.235], Surface.BONE, { base: BONE_COLOR }),
  ],
  [Feature.BEARD]: (look) => [
    part('beard', Joint.HEAD, [0.42, 0.22, 0.08], [0, 0.05, -0.25], Surface.HAIR, { base: look.hair }),
  ],
});

const HEADWEAR_PARTS = Object.freeze({
  [Headwear.POINTED_HAT]: ({ outfit }) => [
    part('hat-brim', Joint.HEAD, [0.66, 0.05, 0.66], [0, 0.47, 0], Surface.CLOTH, { base: outfit.primary }),
    part('hat-band', Joint.HEAD, [0.42, 0.06, 0.42], [0, 0.52, 0], Surface.CLOTH, { base: outfit.trim }),
    part('hat-crown', Joint.HEAD, [0.4, 0.16, 0.4], [0, 0.6, 0], Surface.CLOTH, { base: outfit.primary }),
    part('hat-middle', Joint.HEAD, [0.28, 0.16, 0.28], [0, 0.76, 0.02], Surface.CLOTH, { base: outfit.primary }),
    part('hat-tip', Joint.HEAD, [0.16, 0.16, 0.16], [0, 0.91, 0.06], Surface.CLOTH, { base: outfit.primary }, [0.3, 0, 0]),
  ],
  [Headwear.HOOD]: ({ outfit }) => [
    part('hood-top', Joint.HEAD, [0.51, 0.06, 0.51], [0, 0.48, 0.01], Surface.CLOTH, { base: outfit.primary }),
    part('hood-back', Joint.HEAD, [0.51, 0.48, 0.05], [0, 0.24, 0.25], Surface.CLOTH, { base: outfit.primary }),
    part('hood-left', Joint.HEAD, [0.05, 0.48, 0.46], [-0.25, 0.24, 0.02], Surface.CLOTH, { base: outfit.primary }),
    part('hood-right', Joint.HEAD, [0.05, 0.48, 0.46], [0.25, 0.24, 0.02], Surface.CLOTH, { base: outfit.primary }),
    part('cloak', Joint.BODY, [0.46, 0.8, 0.04], [0, 0.97, 0.14], Surface.CLOTH, { base: outfit.primary }),
  ],
  [Headwear.LEAF_CROWN]: ({ outfit }) => [
    part('crown-front', Joint.HEAD, [0.5, 0.07, 0.04], [0, 0.42, -0.245], Surface.LEAF, { base: outfit.trim }),
    part('crown-back', Joint.HEAD, [0.5, 0.07, 0.04], [0, 0.42, 0.245], Surface.LEAF, { base: outfit.trim }),
    part('crown-left', Joint.HEAD, [0.04, 0.07, 0.5], [-0.245, 0.42, 0], Surface.LEAF, { base: outfit.trim }),
    part('crown-right', Joint.HEAD, [0.04, 0.07, 0.5], [0.245, 0.42, 0], Surface.LEAF, { base: outfit.trim }),
    part('crown-sprout', Joint.HEAD, [0.08, 0.1, 0.04], [0, 0.5, -0.245], Surface.LEAF, { base: outfit.trim }),
  ],
  [Headwear.NONE]: () => [],
});

const GEAR_PARTS = Object.freeze({
  [Gear.STAFF]: ({ outfit }) => [
    part('staff-pole', Joint.RIGHT_ARM, [0.06, 1.4, 0.06], [0, HAND_Y + 0.2, -0.13], Surface.WOOD, { base: WOOD_COLOR }),
    part('staff-orb', Joint.RIGHT_ARM, [0.14, 0.14, 0.14], [0, HAND_Y + 0.97, -0.13], Surface.GLOW, { base: outfit.trim }),
  ],
  [Gear.GNARLED_STAFF]: ({ outfit }) => [
    part('staff-pole', Joint.RIGHT_ARM, [0.07, 1.4, 0.07], [0, HAND_Y + 0.2, -0.13], Surface.WOOD, { base: DARK_WOOD_COLOR }),
    part('staff-knot', Joint.RIGHT_ARM, [0.16, 0.12, 0.16], [0, HAND_Y + 0.94, -0.13], Surface.WOOD, { base: DARK_WOOD_COLOR }),
    part('staff-leaves', Joint.RIGHT_ARM, [0.2, 0.1, 0.2], [0, HAND_Y + 1.03, -0.13], Surface.LEAF, { base: outfit.trim }),
  ],
  [Gear.BOW]: () => [
    part('bow-grip', Joint.LEFT_ARM, [0.05, 0.16, 0.06], [0, HAND_Y, -0.15], Surface.LEATHER, { base: LEATHER_COLOR }),
    part('bow-upper', Joint.LEFT_ARM, [0.04, 0.36, 0.05], [0, HAND_Y + 0.25, -0.12], Surface.WOOD, { base: WOOD_COLOR }, [0.3, 0, 0]),
    part('bow-lower', Joint.LEFT_ARM, [0.04, 0.36, 0.05], [0, HAND_Y - 0.25, -0.12], Surface.WOOD, { base: WOOD_COLOR }, [-0.3, 0, 0]),
    part('bow-string', Joint.LEFT_ARM, [0.01, 0.86, 0.01], [0, HAND_Y, -0.04], Surface.BONE, { base: STRING_COLOR }),
  ],
  [Gear.QUIVER]: ({ outfit }) => [
    part('quiver', Joint.BODY, [0.14, 0.5, 0.14], [0.1, 1.1, 0.19], Surface.LEATHER, { base: outfit.secondary }, [0, 0, 0.35]),
    part('quiver-arrows', Joint.BODY, [0.12, 0.08, 0.12], [0.01, 1.37, 0.19], Surface.BONE, { base: STRING_COLOR }, [0, 0, 0.35]),
  ],
  [Gear.SWORD]: ({ outfit }) => [
    part('sword-grip', Joint.RIGHT_ARM, [0.05, 0.05, 0.14], [0, HAND_Y, -0.1], Surface.LEATHER, { base: LEATHER_COLOR }),
    part('sword-guard', Joint.RIGHT_ARM, [0.22, 0.05, 0.05], [0, HAND_Y, -0.19], Surface.METAL, { base: outfit.trim }),
    part('sword-blade', Joint.RIGHT_ARM, [0.06, 0.03, 0.62], [0, HAND_Y, -0.52], Surface.METAL, { base: STEEL_COLOR }),
  ],
  [Gear.SHIELD]: ({ outfit }) => [
    part('shield', Joint.LEFT_ARM, [0.05, 0.5, 0.4], [-0.13, -0.4, 0], Surface.CLOTH, { base: outfit.trim }),
    part('shield-boss', Joint.LEFT_ARM, [0.03, 0.1, 0.1], [-0.17, -0.4, 0], Surface.METAL, { base: STEEL_COLOR }),
  ],
});

export function accessoryParts(look) {
  return [
    ...look.features.flatMap((feature) => FEATURE_PARTS[feature](look)),
    ...HEADWEAR_PARTS[look.headwear](look),
    ...look.gear.flatMap((gear) => GEAR_PARTS[gear](look)),
  ];
}
