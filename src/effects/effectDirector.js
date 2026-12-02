import { EFFECT_STYLES, styleOfSpell } from './effectStyles.js';
import { burstParticles, columnParticle, coneParticle, glowAlong, sparksAlong, spiralParticle, trailParticle, waveParticle } from './emitters.js';
import { lightningPath } from './lightning.js';
import { Particles } from './particles.js';

export const VisualKind = Object.freeze({
  IMPACT: 'impact',
  CONE: 'cone',
  LINE: 'line',
  WAVE: 'wave',
  SPHERE: 'sphere',
  LIGHTNING: 'lightning',
  HEAL: 'heal',
  MARK: 'mark',
  ENSNARE: 'ensnare',
});

const BOLT = Object.freeze({ life: 0.35, flicker: 0.05, segments: 10, jitter: 0.18 });
const STREAMS = Object.freeze({
  [VisualKind.CONE]: Object.freeze({ seconds: 0.45, rate: 260 }),
  [VisualKind.LINE]: Object.freeze({ seconds: 0.4, rate: 220 }),
  [VisualKind.WAVE]: Object.freeze({ seconds: 0.25, rate: 450 }),
  [VisualKind.HEAL]: Object.freeze({ seconds: 0.9, rate: 60 }),
  [VisualKind.MARK]: Object.freeze({ seconds: 0.8, rate: 50 }),
  [VisualKind.ENSNARE]: Object.freeze({ seconds: 1, rate: 70 }),
});
const SPHERE_SCALE = 1.3;
const BLOCK_HEIGHT = 1;
const LINE_SPREAD = 0.07;

function blockCenter({ x, y, z }) {
  return { x: x + 0.5, y: y + 0.5, z: z + 0.5 };
}

export class EffectDirector {
  constructor({ random = Math.random, particles = new Particles() } = {}) {
    this.random = random;
    this.particles = particles;
    this.streams = [];
    this.bolts = [];
    this.trailCarry = new Map();
    this.handlers = this.createHandlers();
  }

  emit(event) {
    const style = event.style ?? styleOfSpell(event.spell);
    if (style === null) return;
    this.handlers[event.kind]?.(event, style);
  }

  createHandlers() {
    return {
      [VisualKind.IMPACT]: ({ at }, style) => this.spawnAll(burstParticles(style, at, this.random)),
      [VisualKind.SPHERE]: ({ at, size }, style) => this.spawnAll(burstParticles(style, at, this.random, Math.max(1, size) * SPHERE_SCALE)),
      [VisualKind.CONE]: ({ origin, direction, size }, style) => this.stream(VisualKind.CONE, () => coneParticle(style, origin, direction, size, this.random)),
      [VisualKind.LINE]: ({ origin, direction, size }, style) => this.stream(VisualKind.LINE, () => coneParticle(style, origin, direction, size, this.random, LINE_SPREAD)),
      [VisualKind.WAVE]: ({ origin, direction, size }, style) => this.stream(VisualKind.WAVE, () => waveParticle(style, origin, direction, size, this.random)),
      [VisualKind.HEAL]: ({ at, height }, style) => this.stream(VisualKind.HEAL, () => columnParticle(style, at, height, this.random)),
      [VisualKind.MARK]: ({ target }, style) => this.markTarget(style, blockCenter(target)),
      [VisualKind.ENSNARE]: ({ target }, style) => this.ensnare(style, blockCenter(target)),
      [VisualKind.LIGHTNING]: ({ from, to }, style) => this.bolt(style, from, to),
    };
  }

  markTarget(style, center) {
    this.spawnAll(burstParticles(style, center, this.random));
    this.stream(VisualKind.MARK, () => columnParticle(style, { x: center.x, y: center.y - 0.5, z: center.z }, BLOCK_HEIGHT, this.random));
  }

  ensnare(style, center) {
    const started = { elapsed: 0 };
    this.stream(VisualKind.ENSNARE, () => spiralParticle(style, center, Math.min(1, started.elapsed / STREAMS[VisualKind.ENSNARE].seconds), this.random), started);
  }

  bolt(style, from, to) {
    const points = lightningPath(from, to, BOLT.segments, BOLT.jitter, this.random);
    this.bolts.push({ style, from, to, age: 0, sinceFlicker: 0, points });
    this.spawnAll(glowAlong(style, points, this.random));
    this.spawnAll(burstParticles(style, to, this.random));
  }

  stream(kind, spawn, clock = { elapsed: 0 }) {
    const { seconds, rate } = STREAMS[kind];
    this.streams.push({ remaining: seconds, rate, carry: 0, spawn, clock });
  }

  spawnAll(specs) {
    specs.forEach((spec) => this.particles.spawn(spec));
  }

  trail(projectiles, dt) {
    const alive = new Set();
    projectiles.forEach(({ id, position, payload }) => {
      const style = styleOfSpell(payload.spell?.id);
      if (style === null) return;
      alive.add(id);
      const due = (this.trailCarry.get(id) ?? 0) + EFFECT_STYLES[style].trail.rate * dt;
      for (let count = 0; count < Math.floor(due); count += 1) this.particles.spawn(trailParticle(style, position, this.random));
      this.trailCarry.set(id, due % 1);
    });
    [...this.trailCarry.keys()].filter((id) => !alive.has(id)).forEach((id) => this.trailCarry.delete(id));
  }

  update(dt) {
    this.streams.forEach((stream) => this.runStream(stream, dt));
    this.streams = this.streams.filter(({ remaining }) => remaining > 0);
    this.bolts.forEach((bolt) => this.ageBolt(bolt, dt));
    this.bolts = this.bolts.filter(({ age }) => age < BOLT.life);
    this.particles.update(dt);
  }

  runStream(stream, dt) {
    const step = Math.min(dt, stream.remaining);
    stream.remaining -= dt;
    stream.clock.elapsed += step;
    const due = stream.carry + stream.rate * step;
    for (let count = 0; count < Math.floor(due); count += 1) this.particles.spawn(stream.spawn());
    stream.carry = due % 1;
  }

  ageBolt(bolt, dt) {
    bolt.age += dt;
    bolt.sinceFlicker += dt;
    if (bolt.sinceFlicker < BOLT.flicker) return;
    bolt.sinceFlicker = 0;
    bolt.points = lightningPath(bolt.from, bolt.to, BOLT.segments, BOLT.jitter, this.random);
    this.spawnAll(glowAlong(bolt.style, bolt.points, this.random));
    this.spawnAll(sparksAlong(bolt.style, bolt.points, this.random));
  }
}
