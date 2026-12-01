import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REST_DURATIONS, RestEvent, RestKind, RestTracker } from '../src/survival/rest.js';

test('descanso curto dura 30 s e o longo 2 min (1 hora do SRD = 30 s)', () => {
  assert.equal(REST_DURATIONS[RestKind.SHORT], 30);
  assert.equal(REST_DURATIONS[RestKind.LONG], 120);
});

test('o descanso termina depois da duração se o personagem ficar parado', () => {
  const rest = new RestTracker();
  assert.equal(rest.start(RestKind.SHORT), true);
  assert.equal(rest.start(RestKind.LONG), false);
  assert.deepEqual(rest.update(29, { moving: false }), { event: RestEvent.RESTING, kind: RestKind.SHORT });
  assert.deepEqual(rest.update(1, { moving: false }), { event: RestEvent.COMPLETED, kind: RestKind.SHORT });
  assert.equal(rest.active, null);
});

test('mover-se ou cancel interrompem o descanso', () => {
  const rest = new RestTracker();
  rest.start(RestKind.LONG);
  assert.deepEqual(rest.update(10, { moving: true }), { event: RestEvent.INTERRUPTED, kind: RestKind.LONG });
  rest.start(RestKind.SHORT);
  assert.equal(rest.cancel(), true);
  assert.equal(rest.update(1, { moving: false }), null);
});

test('status informa o tempo restante', () => {
  const rest = new RestTracker();
  rest.start(RestKind.SHORT);
  rest.update(12.5, { moving: false });
  assert.deepEqual(rest.status(), { kind: RestKind.SHORT, remaining: 17.5 });
});
