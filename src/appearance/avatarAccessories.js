import { Feature } from './appearance.js';
import { Headwear } from './classOutfits.js';
import { Joint, Surface, part } from './avatarSkeleton.js';
import { gearParts } from './avatarGear.js';

const BONE_COLOR = 0xf2ead8;
const HORN_COLOR = 0x3a2a2a;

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
  [Feature.BIG_NOSE]: (look) => [
    part('nose', Joint.HEAD, [0.1, 0.1, 0.08], [0, 0.17, -0.27], Surface.SKIN, { base: look.skin }),
  ],
  [Feature.SNOUT]: (look) => [
    part('snout', Joint.HEAD, [0.3, 0.16, 0.16], [0, 0.11, -0.3], Surface.SKIN, { base: look.skin }),
    part('snout-crest', Joint.HEAD, [0.12, 0.08, 0.3], [0, 0.49, 0.06], Surface.HAIR, { base: look.hair }),
  ],
  [Feature.HORNS]: () => [
    part('left-horn', Joint.HEAD, [0.07, 0.07, 0.24], [-0.15, 0.44, 0.2], Surface.BONE, { base: BONE_COLOR }, [0.5, 0, 0]),
    part('right-horn', Joint.HEAD, [0.07, 0.07, 0.24], [0.15, 0.44, 0.2], Surface.BONE, { base: BONE_COLOR }, [0.5, 0, 0]),
  ],
  [Feature.CURVED_HORNS]: () => [
    part('left-horn', Joint.HEAD, [0.07, 0.16, 0.07], [-0.17, 0.5, -0.06], Surface.BONE, { base: HORN_COLOR }, [-0.35, 0, 0.3]),
    part('left-horn-tip', Joint.HEAD, [0.05, 0.1, 0.05], [-0.21, 0.6, 0.02], Surface.BONE, { base: HORN_COLOR }, [0.6, 0, 0.3]),
    part('right-horn', Joint.HEAD, [0.07, 0.16, 0.07], [0.17, 0.5, -0.06], Surface.BONE, { base: HORN_COLOR }, [-0.35, 0, -0.3]),
    part('right-horn-tip', Joint.HEAD, [0.05, 0.1, 0.05], [0.21, 0.6, 0.02], Surface.BONE, { base: HORN_COLOR }, [0.6, 0, -0.3]),
  ],
  [Feature.TAIL]: (look) => [
    part('tail', Joint.BODY, [0.06, 0.06, 0.4], [0, 0.66, 0.26], Surface.SKIN, { base: look.skin }, [0.6, 0, 0]),
    part('tail-tip', Joint.BODY, [0.1, 0.1, 0.08], [0, 0.52, 0.44], Surface.SKIN, { base: look.skin }),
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

export function accessoryParts(look, equipment) {
  return [
    ...look.features.flatMap((feature) => FEATURE_PARTS[feature](look)),
    ...HEADWEAR_PARTS[look.headwear](look),
    ...gearParts(look, equipment),
  ];
}
