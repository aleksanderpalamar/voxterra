import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Grip, WalkCycle } from '../src/animation/walkCycle.js';

const STEP = 1 / 60;

function walk(cycle, speed, seconds) {
  for (let elapsed = 0; elapsed < seconds; elapsed += STEP) cycle.advance(STEP, speed * STEP);
}

test('parado, braços e pernas ficam retos', () => {
  const cycle = new WalkCycle();
  walk(cycle, 0, 1);
  const pose = cycle.pose(Grip.EMPTY);
  for (const limb of ['leftLeg', 'rightLeg', 'leftArm', 'rightArm']) assert.ok(Math.abs(pose[limb]) < 1e-9, limb);
});

test('andando, as pernas se alternam e cada braço acompanha a perna oposta', () => {
  const cycle = new WalkCycle();
  walk(cycle, 4.3, 0.9);
  const pose = cycle.pose(Grip.EMPTY);
  assert.ok(Math.abs(pose.leftLeg) > 0.2, `perna ${pose.leftLeg}`);
  assert.equal(pose.rightLeg, -pose.leftLeg);
  assert.ok(Math.sign(pose.leftArm) === Math.sign(pose.rightLeg));
  assert.ok(Math.abs(pose.leftArm) < Math.abs(pose.leftLeg));
});

test('ao parar, o balanço some aos poucos', () => {
  const cycle = new WalkCycle();
  walk(cycle, 4.3, 1);
  cycle.advance(STEP, 0);
  const amplitudeAfterOneFrame = cycle.amplitude;
  walk(cycle, 0, 1);
  assert.ok(amplitudeAfterOneFrame > 0.5);
  assert.ok(cycle.amplitude < 0.01);
});

test('um teleporte não conta como passo', () => {
  const cycle = new WalkCycle();
  cycle.advance(STEP, 50);
  assert.equal(cycle.amplitude, 0);
  assert.equal(cycle.phase, 0);
});

test('segurando algo, o braço direito fica erguido para a frente', () => {
  const cycle = new WalkCycle();
  walk(cycle, 0, 0.5);
  assert.ok(cycle.pose(Grip.HOLDING).rightArm > 0.2);
  assert.ok(Math.abs(cycle.pose(Grip.HOLDING).leftArm) < 1e-9);
});
