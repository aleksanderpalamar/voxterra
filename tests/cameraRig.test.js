import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CameraRig } from '../src/camera/cameraRig.js';
import { CameraMode } from '../src/camera/cameraPlacement.js';

const VIEWER = Object.freeze({ yaw: 0, pitch: 0, eyePosition: () => ({ x: 0.5, y: 5, z: 0.5 }) });

test('começa em primeira pessoa e avança um modo a cada ciclo', () => {
  const rig = new CameraRig(() => false);
  assert.equal(rig.mode, CameraMode.FIRST_PERSON);
  rig.cycle();
  assert.equal(rig.mode, CameraMode.THIRD_PERSON_BACK);
  assert.ok(rig.viewpoint(VIEWER).position.z > 4);
  rig.cycle();
  rig.cycle();
  assert.deepEqual(rig.viewpoint(VIEWER).position, VIEWER.eyePosition());
});
