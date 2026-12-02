import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ActionSwing, SWINGS, SwingStyle, swingOffsets } from '../src/animation/actionSwing.js';

test('cada movimento começa e termina na posição de descanso', () => {
  for (const style of Object.values(SwingStyle)) {
    assert.deepEqual(swingOffsets(style, 0), { armPitch: 0, viewPitch: 0, viewYaw: 0, viewPush: 0 }, style);
    assert.deepEqual(swingOffsets(style, 1), { armPitch: 0, viewPitch: 0, viewYaw: 0, viewPush: 0 }, style);
  }
});

test('o corte ergue a arma e desce cruzando a tela', () => {
  assert.ok(Math.abs(swingOffsets(SwingStyle.SLASH, 0.3).armPitch - 1.9) < 1e-9);
  assert.ok(swingOffsets(SwingStyle.SLASH, 0.6).armPitch < 0);
  assert.ok(swingOffsets(SwingStyle.SLASH, 0.3).viewYaw < 0 && swingOffsets(SwingStyle.SLASH, 0.6).viewYaw > 1, 'desce cruzando para o centro');
});

test('o arco puxa a corda para perto e a magia empurra o cajado para frente', () => {
  assert.ok(swingOffsets(SwingStyle.DRAW, 0.5).viewPush > 0.15);
  assert.ok(swingOffsets(SwingStyle.CAST, 0.35).viewPush < 0);
  assert.ok(swingOffsets(SwingStyle.CAST, 0.35).armPitch > 1);
});

test('o movimento dura o tempo do estilo e depois para', () => {
  const swing = new ActionSwing();
  assert.equal(swing.active, false);
  swing.start(SwingStyle.SLASH);
  swing.advance(SWINGS[SwingStyle.SLASH].duration * 0.3);
  assert.ok(swing.offsets().armPitch > 1.5);
  swing.advance(SWINGS[SwingStyle.SLASH].duration);
  assert.equal(swing.active, false);
  assert.equal(swing.offsets().armPitch, 0);
});
