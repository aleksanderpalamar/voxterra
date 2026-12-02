export const MAX_PARTICLES = 4000;

function channels(hex) {
  return [((hex >> 16) & 0xff) / 255, ((hex >> 8) & 0xff) / 255, (hex & 0xff) / 255];
}

export function mixColor(from, to, t) {
  const [a, b] = [channels(from), channels(to)];
  return a.map((value, index) => value + (b[index] - value) * t);
}

export function particleLook(particle) {
  const t = Math.min(1, particle.age / particle.life);
  return {
    size: particle.size + (particle.endSize - particle.size) * t,
    color: mixColor(particle.color, particle.endColor, t),
    alpha: 1 - t * t,
  };
}

export class Particles {
  constructor(max = MAX_PARTICLES) {
    this.max = max;
    this.list = [];
  }

  spawn({ position, velocity = { x: 0, y: 0, z: 0 }, life, size, endSize = size, color, endColor = color, gravity = 0, drag = 0 }) {
    if (this.list.length >= this.max) this.list.shift();
    this.list.push({ ...position, vx: velocity.x, vy: velocity.y, vz: velocity.z, life, size, endSize, color, endColor, gravity, drag, age: 0 });
  }

  update(dt) {
    this.list.forEach((particle) => this.step(particle, dt));
    this.list = this.list.filter(({ age, life }) => age < life);
  }

  step(particle, dt) {
    particle.age += dt;
    particle.vy -= particle.gravity * dt;
    const keep = Math.max(0, 1 - particle.drag * dt);
    particle.vx *= keep;
    particle.vy *= keep;
    particle.vz *= keep;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.z += particle.vz * dt;
  }
}
