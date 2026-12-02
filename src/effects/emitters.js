import { EFFECT_STYLES } from './effectStyles.js';

const CONE_SPREAD = 0.45;
const CONE_SPEED = 9;
const WAVE_SECONDS = 0.4;
const BODY_RADIUS = 0.55;
const BODY_HEIGHT = 1.8;
const TAU = Math.PI * 2;
const BOLT_GLOW = Object.freeze({ life: [0.06, 0.1], size: [0.14, 0.22], endSize: 0.06, gravity: 0, drag: 0 });
const GLOW_PER_SEGMENT = 5;

function between(random, [min, max]) {
  return min + random() * (max - min);
}

function pick(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}

function randomUnit(random) {
  const z = random() * 2 - 1;
  const angle = random() * TAU;
  const radius = Math.sqrt(1 - z * z);
  return { x: radius * Math.cos(angle), y: z, z: radius * Math.sin(angle) };
}

function normalized({ x, y, z }) {
  const length = Math.hypot(x, y, z) || 1;
  return { x: x / length, y: y / length, z: z / length };
}

function base(styleId, random, shape) {
  const { palette, fade } = EFFECT_STYLES[styleId];
  return { life: between(random, shape.life), size: between(random, shape.size), endSize: shape.endSize, color: pick(random, palette), endColor: fade, gravity: shape.gravity, drag: shape.drag };
}

export function trailParticle(styleId, position, random) {
  const { trail } = EFFECT_STYLES[styleId];
  const jitter = randomUnit(random);
  return {
    ...base(styleId, random, trail),
    position: { ...position },
    velocity: { x: jitter.x * trail.spread, y: jitter.y * trail.spread + trail.rise, z: jitter.z * trail.spread },
  };
}

export function burstParticles(styleId, center, random, scale = 1) {
  const { burst } = EFFECT_STYLES[styleId];
  return Array.from({ length: Math.round(burst.count * scale) }, () => {
    const direction = randomUnit(random);
    const speed = between(random, burst.speed) * scale;
    return {
      ...base(styleId, random, burst),
      position: { ...center },
      velocity: { x: direction.x * speed, y: direction.y * speed + burst.rise, z: direction.z * speed },
    };
  });
}

export function coneParticle(styleId, origin, direction, length, random, spread = CONE_SPREAD) {
  const jitter = randomUnit(random);
  const heading = normalized({ x: direction.x + jitter.x * spread, y: direction.y + jitter.y * spread, z: direction.z + jitter.z * spread });
  const speed = CONE_SPEED * (0.7 + random() * 0.6);
  return {
    ...base(styleId, random, EFFECT_STYLES[styleId].burst),
    life: length / speed,
    position: { ...origin },
    velocity: { x: heading.x * speed, y: heading.y * speed, z: heading.z * speed },
    drag: 0,
  };
}

export function waveParticle(styleId, origin, direction, size, random) {
  const forward = normalized({ x: direction.x, y: 0, z: direction.z });
  const right = { x: -forward.z, y: 0, z: forward.x };
  const across = (random() - 0.5) * size;
  const up = (random() - 0.5) * size;
  const speed = size / WAVE_SECONDS;
  return {
    ...base(styleId, random, EFFECT_STYLES[styleId].burst),
    life: WAVE_SECONDS,
    position: { x: origin.x + right.x * across, y: origin.y + up, z: origin.z + right.z * across },
    velocity: { x: forward.x * speed, y: 0, z: forward.z * speed },
    drag: 0,
  };
}

export function columnParticle(styleId, feet, random) {
  const angle = random() * TAU;
  const { trail } = EFFECT_STYLES[styleId];
  return {
    ...base(styleId, random, trail),
    position: { x: feet.x + Math.cos(angle) * BODY_RADIUS, y: feet.y + random() * BODY_HEIGHT, z: feet.z + Math.sin(angle) * BODY_RADIUS },
    velocity: { x: 0, y: trail.rise, z: 0 },
  };
}

export function spiralParticle(styleId, center, phase, random) {
  const angle = phase * TAU * 3;
  const { trail } = EFFECT_STYLES[styleId];
  return {
    ...base(styleId, random, trail),
    position: { x: center.x + Math.cos(angle) * BODY_RADIUS, y: center.y - 0.5 + phase, z: center.z + Math.sin(angle) * BODY_RADIUS },
    velocity: { x: 0, y: trail.rise, z: 0 },
  };
}

export function glowAlong(styleId, points, random) {
  return points.slice(1).flatMap((to, index) => {
    const from = points[index];
    return Array.from({ length: GLOW_PER_SEGMENT }, (_, step) => {
      const t = step / GLOW_PER_SEGMENT;
      const position = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, z: from.z + (to.z - from.z) * t };
      return { ...base(styleId, random, BOLT_GLOW), position, velocity: { x: 0, y: 0, z: 0 } };
    });
  });
}

export function sparksAlong(styleId, points, random) {
  return points.map((point) => ({ ...base(styleId, random, EFFECT_STYLES[styleId].trail), position: { ...point }, velocity: randomUnit(random) }));
}
