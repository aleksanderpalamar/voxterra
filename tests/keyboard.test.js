import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Keyboard } from '../src/input/keyboard.js';

class FakeTarget {
  constructor() {
    this.listeners = {};
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }

  dispatch(type, event) {
    this.listeners[type](event);
  }
}

function keyEvent(code, target = { tagName: 'CANVAS' }) {
  return { code, target, repeat: false, prevented: false, preventDefault() { this.prevented = true; } };
}

test('Keyboard bloqueia o padrão do Espaço durante o jogo e registra a tecla', () => {
  const target = new FakeTarget();
  const keyboard = new Keyboard(target);
  const event = keyEvent('Space');
  target.dispatch('keydown', event);
  assert.equal(event.prevented, true);
  assert.equal(keyboard.isPressed('Space'), true);
});

test('Keyboard ignora teclas digitadas em campos de texto', () => {
  const target = new FakeTarget();
  const keyboard = new Keyboard(target);
  const pressed = [];
  keyboard.onKeyPressed((code) => pressed.push(code));
  for (const field of [{ tagName: 'INPUT' }, { tagName: 'TEXTAREA' }, { tagName: 'DIV', isContentEditable: true }]) {
    const event = keyEvent('Space', field);
    target.dispatch('keydown', event);
    assert.equal(event.prevented, false, field.tagName);
  }
  assert.equal(keyboard.isPressed('Space'), false);
  assert.deepEqual(pressed, []);
});

test('Keyboard só bloqueia o padrão das teclas capturadas enquanto estiverem capturadas', () => {
  const target = new FakeTarget();
  const keyboard = new Keyboard(target);
  const before = keyEvent('F5');
  target.dispatch('keydown', before);
  keyboard.setCapturedKeys(['F5']);
  const during = keyEvent('F5');
  target.dispatch('keydown', during);
  keyboard.setCapturedKeys([]);
  const after = keyEvent('F5');
  target.dispatch('keydown', after);
  assert.deepEqual([before.prevented, during.prevented, after.prevented], [false, true, false]);
});
