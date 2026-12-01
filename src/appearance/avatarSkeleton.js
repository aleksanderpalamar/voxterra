export const Joint = Object.freeze({
  BODY: 'body',
  HEAD: 'head',
  LEFT_ARM: 'left-arm',
  RIGHT_ARM: 'right-arm',
  LEFT_LEG: 'left-leg',
  RIGHT_LEG: 'right-leg',
});

export const Surface = Object.freeze({
  HEAD: 'head',
  TORSO: 'torso',
  ARM: 'arm',
  LEG: 'leg',
  SKIN: 'skin',
  HAIR: 'hair',
  CLOTH: 'cloth',
  LEATHER: 'leather',
  METAL: 'metal',
  WOOD: 'wood',
  LEAF: 'leaf',
  GLOW: 'glow',
  BONE: 'bone',
});

export const BODY_SIZES = Object.freeze({
  head: 0.45,
  torso: Object.freeze([0.44, 0.67, 0.24]),
  arm: Object.freeze([0.2, 0.67, 0.22]),
  leg: Object.freeze([0.22, 0.68, 0.22]),
});

const HIP_Y = BODY_SIZES.leg[1];
const NECK_Y = HIP_Y + BODY_SIZES.torso[1];
const SHOULDER_X = BODY_SIZES.torso[0] / 2 + BODY_SIZES.arm[0] / 2;
const HIP_X = BODY_SIZES.leg[0] / 2;

export const HAND_Y = -0.6;

export const JOINT_PIVOTS = Object.freeze({
  [Joint.BODY]: Object.freeze([0, 0, 0]),
  [Joint.HEAD]: Object.freeze([0, NECK_Y, 0]),
  [Joint.LEFT_ARM]: Object.freeze([-SHOULDER_X, NECK_Y, 0]),
  [Joint.RIGHT_ARM]: Object.freeze([SHOULDER_X, NECK_Y, 0]),
  [Joint.LEFT_LEG]: Object.freeze([-HIP_X, HIP_Y, 0]),
  [Joint.RIGHT_LEG]: Object.freeze([HIP_X, HIP_Y, 0]),
});

export const BOOT_COLOR = 0x3b2a1e;

export function part(id, joint, size, position, surface, colors, rotation = [0, 0, 0]) {
  return Object.freeze({ id, joint, size, position, rotation, surface, colors: Object.freeze(colors) });
}

export function bodyParts(look) {
  const { head, torso, arm, leg } = BODY_SIZES;
  const sleeve = { base: look.outfit.primary, skin: look.skin };
  const trousers = { base: look.outfit.secondary, boot: BOOT_COLOR };
  return [
    part('head', Joint.HEAD, [head, head, head], [0, head / 2, 0], Surface.HEAD, { skin: look.skin, hair: look.hair }),
    part('torso', Joint.BODY, torso, [0, HIP_Y + torso[1] / 2, 0], Surface.TORSO, { base: look.outfit.primary, trim: look.outfit.trim }),
    part('left-arm', Joint.LEFT_ARM, arm, [0, -arm[1] / 2, 0], Surface.ARM, sleeve),
    part('right-arm', Joint.RIGHT_ARM, arm, [0, -arm[1] / 2, 0], Surface.ARM, sleeve),
    part('left-leg', Joint.LEFT_LEG, leg, [0, -leg[1] / 2, 0], Surface.LEG, trousers),
    part('right-leg', Joint.RIGHT_LEG, leg, [0, -leg[1] / 2, 0], Surface.LEG, trousers),
  ];
}
