export const SwingStyle = Object.freeze({
  SLASH: 'slash',
  DRAW: 'draw',
  CAST: 'cast',
});

function key(at, armPitch, viewPitch, viewYaw, viewPush) {
  return Object.freeze({ at, armPitch, viewPitch, viewYaw, viewPush });
}

const REST = Object.freeze({ armPitch: 0, viewPitch: 0, viewYaw: 0, viewPush: 0 });

export const SWINGS = Object.freeze({
  [SwingStyle.SLASH]: Object.freeze({
    duration: 0.4,
    keys: [key(0, 0, 0, 0, 0), key(0.3, 1.9, 0.7, -0.4, 0), key(0.6, -0.3, -0.1, 1.2, -0.1), key(1, 0, 0, 0, 0)],
  }),
  [SwingStyle.DRAW]: Object.freeze({
    duration: 0.45,
    keys: [key(0, 0, 0, 0, 0), key(0.4, 0.5, 0.1, 0, 0.18), key(0.55, 0.45, 0.05, 0, 0.2), key(0.7, 0.2, 0, 0, -0.05), key(1, 0, 0, 0, 0)],
  }),
  [SwingStyle.CAST]: Object.freeze({
    duration: 0.5,
    keys: [key(0, 0, 0, 0, 0), key(0.35, 1.1, 0.35, 0, -0.15), key(0.6, 0.9, 0.25, 0, -0.12), key(1, 0, 0, 0, 0)],
  }),
});

const FIELDS = Object.freeze(['armPitch', 'viewPitch', 'viewYaw', 'viewPush']);

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

export function swingOffsets(style, progress) {
  const { keys } = SWINGS[style];
  const t = Math.min(1, Math.max(0, progress));
  const index = Math.max(1, keys.findIndex(({ at }) => at >= t));
  const [from, to] = [keys[index - 1], keys[index]];
  const blend = smoothstep((t - from.at) / (to.at - from.at || 1));
  return Object.fromEntries(FIELDS.map((field) => [field, from[field] + (to[field] - from[field]) * blend]));
}

export class ActionSwing {
  constructor() {
    this.style = null;
    this.elapsed = 0;
  }

  get active() {
    return this.style !== null;
  }

  start(style) {
    this.style = style;
    this.elapsed = 0;
  }

  advance(dt) {
    if (!this.active) return;
    this.elapsed += dt;
    if (this.elapsed >= SWINGS[this.style].duration) this.style = null;
  }

  offsets() {
    if (!this.active) return REST;
    return swingOffsets(this.style, this.elapsed / SWINGS[this.style].duration);
  }
}
