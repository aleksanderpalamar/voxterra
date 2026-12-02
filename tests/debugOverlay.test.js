import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DebugOverlay, compassOf, formatDebugLines } from '../src/hud/debugOverlay.js';
import { Biome } from '../src/world/biomes.js';

const column = { biome: Biome.TAIGA, continentalness: 0.456, climate: { temperature: -0.3456, humidity: 0.1 } };

test('formatDebugLines mostra posição, chunk, bioma e clima', () => {
  const lines = formatDebugLines({ x: -17.25, y: 30, z: 5.5 }, column);
  assert.deepEqual(lines, [
    'XYZ: -17.3 / 30.0 / 5.5',
    'Chunk: -2, 0',
    'Bioma: Taiga',
    'Continentalidade: 0.46',
    'Temperatura: -0.35',
    'Umidade: 0.10',
  ]);
});

test('formatDebugLines mostra a hora e o dia do mundo quando há relógio', () => {
  const lines = formatDebugLines({ x: 0, y: 0, z: 0 }, column, { hour: 19.25, day: 3 });
  assert.equal(lines.at(-1), 'Hora: 19:15 · dia 3');
  assert.equal(formatDebugLines({ x: 0, y: 0, z: 0 }, column).length, 6);
});

test('formatDebugLines aponta o povoado mais próximo com distância e direção', () => {
  const settlement = { name: 'Brookford', cultureName: 'River Folk', position: { x: 30, y: 40, z: -40 } };
  const lines = formatDebugLines({ x: 0, y: 0, z: 0 }, column, null, settlement);
  assert.equal(lines.at(-1), 'Povoado: Brookford (River Folk) · 50 m NE');
  assert.deepEqual([compassOf(1, 0), compassOf(0, 1), compassOf(-1, 0), compassOf(0, -1)], ['L', 'S', 'O', 'N']);
});

class FakePanel {
  constructor() {
    this.visible = false;
    this.lines = null;
  }

  setVisible(visible) {
    this.visible = visible;
  }

  render(lines) {
    this.lines = lines;
  }
}

test('o painel começa oculto e só é atualizado quando visível', () => {
  const panel = new FakePanel();
  let lookups = 0;
  const overlay = new DebugOverlay(panel, () => {
    lookups += 1;
    return column;
  });
  overlay.update({ x: 0, y: 0, z: 0 });
  assert.equal(panel.visible, false);
  assert.equal(lookups, 0);
  overlay.toggle();
  overlay.update({ x: 0, y: 0, z: 0 });
  assert.equal(panel.visible, true);
  assert.equal(lookups, 1);
  assert.equal(panel.lines[2], 'Bioma: Taiga');
  overlay.toggle();
  assert.equal(panel.visible, false);
});

test('a coluna consultada é a que está sob o jogador', () => {
  const asked = [];
  const overlay = new DebugOverlay(new FakePanel(), (x, z) => {
    asked.push([x, z]);
    return column;
  });
  overlay.toggle();
  overlay.update({ x: -0.5, y: 10, z: 3.9 });
  assert.deepEqual(asked, [[-1, 3]]);
});

test('valores muito próximos de zero não aparecem como -0.00', () => {
  const nearZero = { ...column, continentalness: -0.001, climate: { temperature: -0.004, humidity: 0.1 } };
  const lines = formatDebugLines({ x: -0.01, y: 30, z: 5.5 }, nearZero);
  assert.equal(lines[0], 'XYZ: 0.0 / 30.0 / 5.5');
  assert.equal(lines[3], 'Continentalidade: 0.00');
  assert.equal(lines[4], 'Temperatura: 0.00');
});
