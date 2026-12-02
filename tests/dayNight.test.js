import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyLightDirection, moonDirection, sunDirection } from '../src/time/celestial.js';
import { SKY_KEYFRAMES, mixColor, skyAt } from '../src/time/skyPalette.js';
import {
  DAY_LENGTH_SECONDS, DayPhase, START_HOUR, WorldClock, formatClock, phaseOf,
} from '../src/time/worldClock.js';

const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≈ ${expected}`);

test('um dia inteiro dura 24 minutos reais: um minuto por hora', () => {
  assert.equal(DAY_LENGTH_SECONDS, 1440);
  const clock = new WorldClock(0);
  clock.advance(60);
  near(clock.hour, 1);
  clock.advance(DAY_LENGTH_SECONDS);
  near(clock.hour, 1);
  assert.equal(clock.day, 2);
});

test('mundo novo começa às 8h do primeiro dia', () => {
  const clock = new WorldClock();
  near(clock.hour, START_HOUR);
  assert.equal(clock.day, 1);
  assert.equal(clock.phase, DayPhase.DAY);
});

test('o relógio não volta no tempo e o horário salvo é restaurado', () => {
  const clock = new WorldClock(100);
  clock.advance(-50);
  assert.equal(clock.snapshot(), 100);
  assert.equal(WorldClock.fromSaved(clock.snapshot()).snapshot(), 100);
  near(WorldClock.fromSaved(undefined).hour, START_HOUR);
  near(WorldClock.fromSaved(-3).hour, START_HOUR);
  near(WorldClock.fromSaved(Number.NaN).hour, START_HOUR);
});

test('as fases do dia seguem as horas', () => {
  assert.deepEqual([0, 4.9, 5, 6.9, 7, 12, 16.9, 17, 18.9, 19, 23.9].map(phaseOf), [
    DayPhase.NIGHT, DayPhase.NIGHT, DayPhase.DAWN, DayPhase.DAWN, DayPhase.DAY, DayPhase.DAY,
    DayPhase.DAY, DayPhase.DUSK, DayPhase.DUSK, DayPhase.NIGHT, DayPhase.NIGHT,
  ]);
});

test('o relógio formata horas e minutos', () => {
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(8.5), '08:30');
  assert.equal(formatClock(23.99), '23:59');
});

test('o sol nasce no leste às 6h, culmina ao meio-dia e se põe às 18h', () => {
  const dawn = sunDirection(6);
  near(dawn.y, 0);
  assert.ok(dawn.x > 0.99);
  assert.ok(sunDirection(12).y > 0.85);
  near(sunDirection(18).y, 0);
  assert.ok(sunDirection(18).x < -0.99);
  assert.ok(sunDirection(0).y < -0.85);
  near(Math.hypot(...Object.values(sunDirection(9.3))), 1);
});

test('a lua fica do lado oposto e ilumina a noite', () => {
  const sun = sunDirection(2);
  const moon = moonDirection(2);
  assert.deepEqual([moon.x, moon.y, moon.z], [-sun.x, -sun.y, -sun.z]);
  assert.ok(keyLightDirection(0).y > 0, 'à meia-noite a luz vem da lua, de cima');
  assert.deepEqual(keyLightDirection(12), sunDirection(12));
});

test('o céu vai do azul do dia ao escuro da noite com estrelas', () => {
  const noon = skyAt(12);
  const midnight = skyAt(0);
  assert.equal(noon.zenith, 0x3d7bd9);
  assert.equal(noon.stars, 0);
  assert.equal(midnight.stars, 1);
  assert.ok(noon.lightIntensity > midnight.lightIntensity * 4);
  assert.ok(noon.ambient > midnight.ambient);
  assert.ok(midnight.ambient > 0, 'a noite fica escura mas jogável');
});

test('o céu muda aos poucos, sem saltos entre minutos vizinhos', () => {
  for (let minute = 0; minute < 24 * 60; minute += 1) {
    const a = skyAt(minute / 60);
    const b = skyAt((minute + 1) / 60);
    assert.ok(Math.abs(a.lightIntensity - b.lightIntensity) < 0.05);
    assert.ok(Math.abs(a.ambient - b.ambient) < 0.01);
  }
  assert.deepEqual(skyAt(24), skyAt(0));
  assert.deepEqual(skyAt(-1), skyAt(23));
  assert.equal(SKY_KEYFRAMES[0].hour, 0);
});

test('a mistura de cores interpola cada canal', () => {
  assert.equal(mixColor(0x000000, 0xffffff, 0.5), 0x808080);
  assert.equal(mixColor(0x102030, 0x102030, 0.7), 0x102030);
  assert.equal(mixColor(0xff0000, 0x0000ff, 1), 0x0000ff);
});

test('o braço em primeira pessoa escurece à noite, sem sumir', async () => {
  const { overlayBrightness } = await import('../src/render/dayNightView.js');
  assert.equal(overlayBrightness(skyAt(12).ambient), 1);
  assert.equal(overlayBrightness(skyAt(0).ambient), 0.35);
});
