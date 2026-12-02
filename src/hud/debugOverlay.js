import { biomeName } from '../world/biomes.js';
import { chunkCoordinate } from '../world/chunkLayout.js';
import { formatClock } from '../time/worldClock.js';

function formatValue(value, digits) {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? (0).toFixed(digits) : text;
}

function timeLines(time) {
  if (time === null) return [];
  return [`Hora: ${formatClock(time.hour)} · dia ${time.day}`];
}

export function formatDebugLines(position, column, time = null) {
  const { x, y, z } = position;
  return [
    `XYZ: ${formatValue(x, 1)} / ${formatValue(y, 1)} / ${formatValue(z, 1)}`,
    `Chunk: ${chunkCoordinate(x)}, ${chunkCoordinate(z)}`,
    `Bioma: ${biomeName(column.biome)}`,
    `Continentalidade: ${formatValue(column.continentalness, 2)}`,
    `Temperatura: ${formatValue(column.climate.temperature, 2)}`,
    `Umidade: ${formatValue(column.climate.humidity, 2)}`,
    ...timeLines(time),
  ];
}

export class DebugOverlay {
  constructor(panel, describeColumn, describeTime = () => null) {
    this.panel = panel;
    this.describeColumn = describeColumn;
    this.describeTime = describeTime;
    this.visible = false;
    this.panel.setVisible(false);
  }

  toggle() {
    this.visible = !this.visible;
    this.panel.setVisible(this.visible);
  }

  update(position) {
    if (!this.visible) return;
    const column = this.describeColumn(Math.floor(position.x), Math.floor(position.z));
    this.panel.render(formatDebugLines(position, column, this.describeTime()));
  }
}
