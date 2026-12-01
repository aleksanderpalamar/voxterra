export const Grip = Object.freeze({
  EMPTY: 'empty',
  HOLDING: 'holding',
});

export const WALK_SETTINGS = Object.freeze({
  strideLength: 1.6,
  maxSwing: 0.7,
  armSwingRatio: 0.8,
  holdingArmAngle: 0.35,
  holdingSwingRatio: 0.3,
  blendRate: 10,
  movingSpeed: 0.5,
  teleportSpeed: 20,
});

const FULL_TURN = Math.PI * 2;

export class WalkCycle {
  constructor(settings = WALK_SETTINGS) {
    this.settings = settings;
    this.phase = 0;
    this.amplitude = 0;
  }

  advance(dt, distance) {
    if (dt <= 0) return;
    const speed = distance / dt;
    const walking = speed > this.settings.movingSpeed && speed < this.settings.teleportSpeed;
    if (walking) this.phase = (this.phase + (distance / this.settings.strideLength) * FULL_TURN) % FULL_TURN;
    const target = walking ? 1 : 0;
    this.amplitude += (target - this.amplitude) * Math.min(1, dt * this.settings.blendRate);
  }

  pose(grip) {
    const { maxSwing, armSwingRatio, holdingArmAngle, holdingSwingRatio } = this.settings;
    const swing = Math.sin(this.phase) * maxSwing * this.amplitude;
    const rightArm = grip === Grip.HOLDING ? holdingArmAngle + swing * holdingSwingRatio : swing * armSwingRatio;
    return {
      leftLeg: swing,
      rightLeg: -swing,
      leftArm: -swing * armSwingRatio,
      rightArm,
      bob: Math.abs(Math.sin(this.phase)) * this.amplitude,
    };
  }
}
