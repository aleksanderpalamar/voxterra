import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDLE_INTENT, KeyBinding, hotbarSlotFromKey, isMoving, readMovementIntent } from '../src/input/keyBindings.js';

const pressed = (...codes) => (code) => codes.includes(code);

test('WASD e espaço são convertidos em intenção de movimento', () => {
  assert.deepEqual(readMovementIntent(pressed(KeyBinding.FORWARD, KeyBinding.LEFT, KeyBinding.JUMP)), {
    forward: 1,
    strafe: -1,
    jump: true,
  });
});

test('teclas opostas se anulam', () => {
  const intent = readMovementIntent(pressed(KeyBinding.FORWARD, KeyBinding.BACKWARD, KeyBinding.RIGHT, KeyBinding.LEFT));
  assert.equal(intent.forward, 0);
  assert.equal(intent.strafe, 0);
});

test('teclas numéricas selecionam slots válidos da hotbar', () => {
  assert.equal(hotbarSlotFromKey('Digit1', 5), 0);
  assert.equal(hotbarSlotFromKey('Digit5', 5), 4);
  assert.equal(hotbarSlotFromKey('Digit6', 5), null);
  assert.equal(hotbarSlotFromKey('Digit0', 5), null);
  assert.equal(hotbarSlotFromKey('KeyW', 5), null);
});

test('F3 é a tecla do painel de depuração', () => {
  assert.equal(KeyBinding.DEBUG, 'F3');
});

test('a ficha do personagem abre com C, sem conflitar com outros comandos', () => {
  assert.equal(KeyBinding.CHARACTER_SHEET, 'KeyC');
  const codes = Object.values(KeyBinding);
  assert.equal(new Set(codes).size, codes.length);
});

test('o painel de FPS e atalhos alterna com F2', () => {
  assert.equal(KeyBinding.STATS_PANEL, 'F2');
});

test('Adrenaline Rush usa a tecla R', () => {
  assert.equal(KeyBinding.SPECIES_ABILITY, 'KeyR');
});

test('descanso curto usa Z e descanso longo usa X', () => {
  assert.equal(KeyBinding.SHORT_REST, 'KeyZ');
  assert.equal(KeyBinding.LONG_REST, 'KeyX');
});

test('isMoving detecta qualquer intenção de movimento ou pulo', () => {
  assert.equal(isMoving(IDLE_INTENT), false);
  assert.equal(isMoving({ forward: 0, strafe: -1, jump: false }), true);
  assert.equal(isMoving({ forward: 0, strafe: 0, jump: true }), true);
});

test('o inventário abre com I', () => {
  assert.equal(KeyBinding.INVENTORY, 'KeyI');
});

test('pegar o item mirado usa F', () => {
  assert.equal(KeyBinding.PICK_UP, 'KeyF');
});
