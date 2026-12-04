const TURN = Math.PI * 2;
const DEGREE = Math.PI / 180;

function wave(angle, wavelength, amplitude, cycles) {
  const direction = Object.freeze([Math.cos(angle * DEGREE), Math.sin(angle * DEGREE)]);
  return Object.freeze({ direction, wavelength, amplitude, cycles });
}

export const WATER_MOTION = Object.freeze({
  period: 120,
  maxStep: 0.1,
  swells: Object.freeze([
    wave(20, 9, 0.022, 10),
    wave(115, 6.5, 0.016, 12),
    wave(230, 4.3, 0.01, 16),
  ]),
  ripples: Object.freeze([
    wave(60, 1.7, 0.012, 40),
    wave(160, 1.25, 0.008, 52),
    wave(300, 2.3, 0.014, 30),
  ]),
  rippleFade: Object.freeze([16, 64]),
  shimmer: 0.07,
});

export class WaterClock {
  constructor() {
    this.elapsed = 0;
  }

  advance(dt) {
    const step = Math.min(Math.max(dt, 0), WATER_MOTION.maxStep);
    this.elapsed = (this.elapsed + step) % WATER_MOTION.period;
    return (this.elapsed / WATER_MOTION.period) * TURN;
  }
}
