import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WATER_SURFACE_HEIGHT } from '../src/world/fluids.js';
import { WATER_MOTION, WaterClock } from '../src/render/waterMotion.js';

const TURN = Math.PI * 2;

test('o relógio da água avança com o tempo e devolve uma fase entre 0 e uma volta', () => {
  const clock = new WaterClock();
  assert.equal(clock.advance(0), 0);
  for (let i = 0; i < WATER_MOTION.period / 4 / 0.05; i += 1) clock.advance(0.05);
  assert.ok(Math.abs(clock.advance(0) - TURN / 4) < 1e-9);
  for (let i = 0; i < 5000; i += 1) {
    const phase = clock.advance(0.073);
    assert.ok(phase >= 0 && phase < TURN);
  }
});

test('ao fechar o ciclo a fase volta ao começo, sem acumular tempo sem limite', () => {
  const clock = new WaterClock();
  const frames = Math.round((WATER_MOTION.period * 3 + 5) / 0.05);
  for (let i = 0; i < frames; i += 1) clock.advance(0.05);
  assert.ok(Math.abs(clock.advance(0) - (5 / WATER_MOTION.period) * TURN) < 1e-6);
  assert.ok(clock.elapsed < WATER_MOTION.period);
});

test('pausas longas ou travadas não fazem a água dar saltos', () => {
  const clock = new WaterClock();
  const before = clock.advance(1);
  const after = clock.advance(60);
  assert.ok(after - before <= (WATER_MOTION.maxStep / WATER_MOTION.period) * TURN + 1e-9);
});

test('cada onda dá um número inteiro de voltas por ciclo, então o laço não tem emenda', () => {
  [...WATER_MOTION.swells, ...WATER_MOTION.ripples].forEach(({ cycles }) => assert.ok(Number.isInteger(cycles) && cycles > 0));
});

test('a onda nunca passa da borda do bloco nem afunda a superfície demais', () => {
  const crest = WATER_MOTION.swells.reduce((sum, { amplitude }) => sum + amplitude, 0);
  assert.ok(WATER_SURFACE_HEIGHT + crest < 1, 'não encosta no bloco de cima');
  assert.ok(crest <= 0.08, 'balanço discreto');
});

test('as ondas vão em direções diferentes, com comprimentos maiores que um bloco', () => {
  const waves = [...WATER_MOTION.swells, ...WATER_MOTION.ripples];
  waves.forEach(({ direction, wavelength }) => {
    assert.ok(Math.abs(Math.hypot(...direction) - 1) < 1e-9, 'direção unitária');
    assert.ok(wavelength > 1);
  });
  assert.equal(new Set(waves.map(({ direction }) => direction.join())).size, waves.length);
});
