import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMERA_DISTANCE, CameraMode, nextCameraMode, placeCamera } from '../src/camera/cameraPlacement.js';

const EYE = Object.freeze({ x: 8.5, y: 10.6, z: 8.5 });
const OPEN = () => false;

function close(actual, expected) {
  for (const axis of ['x', 'y', 'z']) assert.ok(Math.abs(actual[axis] - expected[axis]) < 1e-9, `${axis}: ${actual[axis]}`);
}

test('F5 alterna primeira pessoa, terceira por trás, terceira de frente e volta', () => {
  assert.equal(nextCameraMode(CameraMode.FIRST_PERSON), CameraMode.THIRD_PERSON_BACK);
  assert.equal(nextCameraMode(CameraMode.THIRD_PERSON_BACK), CameraMode.THIRD_PERSON_FRONT);
  assert.equal(nextCameraMode(CameraMode.THIRD_PERSON_FRONT), CameraMode.FIRST_PERSON);
});

test('primeira pessoa fica nos olhos com a mesma orientação', () => {
  const view = placeCamera({ eye: EYE, yaw: 1, pitch: 0.2, mode: CameraMode.FIRST_PERSON, isSolid: OPEN });
  assert.deepEqual(view, { position: EYE, yaw: 1, pitch: 0.2 });
});

test('terceira pessoa por trás recua na direção oposta ao olhar', () => {
  const view = placeCamera({ eye: EYE, yaw: 0, pitch: 0, mode: CameraMode.THIRD_PERSON_BACK, isSolid: OPEN });
  close(view.position, { x: EYE.x, y: EYE.y, z: EYE.z + CAMERA_DISTANCE });
  assert.equal(view.yaw, 0);
  assert.equal(view.pitch, 0);
});

test('terceira pessoa de frente fica à frente e olha de volta para o personagem', () => {
  const view = placeCamera({ eye: EYE, yaw: 0, pitch: 0.3, mode: CameraMode.THIRD_PERSON_FRONT, isSolid: OPEN });
  assert.ok(view.position.z < EYE.z - 3);
  assert.ok(view.position.y > EYE.y);
  assert.equal(view.yaw, Math.PI);
  assert.equal(view.pitch, -0.3);
});

test('a câmera se aproxima quando há uma parede atrás do personagem', () => {
  const wallAt = (x, y, z) => z === 10;
  const view = placeCamera({ eye: EYE, yaw: 0, pitch: 0, mode: CameraMode.THIRD_PERSON_BACK, isSolid: wallAt });
  assert.ok(view.position.z < 10, `atravessou a parede: ${view.position.z}`);
  assert.ok(view.position.z > EYE.z, 'deveria continuar atrás do personagem');
});

test('com a cabeça dentro de um bloco a câmera fica nos olhos', () => {
  const view = placeCamera({ eye: EYE, yaw: 0, pitch: 0, mode: CameraMode.THIRD_PERSON_BACK, isSolid: () => true });
  close(view.position, EYE);
});
