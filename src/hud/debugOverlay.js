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

const COMPASS = Object.freeze(['L', 'SE', 'S', 'SO', 'O', 'NO', 'N', 'NE']);

export function compassOf(dx, dz) {
  const octant = Math.round(Math.atan2(dz, dx) / (Math.PI / 4));
  return COMPASS[(octant + 8) % 8];
}

function settlementLines(position, settlement) {
  if (settlement === null) return [];
  const dx = settlement.position.x - position.x;
  const dz = settlement.position.z - position.z;
  return [`Povoado: ${settlement.name} (${settlement.cultureName}) · ${Math.round(Math.hypot(dx, dz))} m ${compassOf(dx, dz)}`];
}

export function formatDebugLines(position, column, time = null, settlement = null) {
  const { x, y, z } = position;
  return [
    `XYZ: ${formatValue(x, 1)} / ${formatValue(y, 1)} / ${formatValue(z, 1)}`,
    `Chunk: ${chunkCoordinate(x)}, ${chunkCoordinate(z)}`,
    `Bioma: ${biomeName(column.biome)}`,
    `Continentalidade: ${formatValue(column.continentalness, 2)}`,
    `Temperatura: ${formatValue(column.climate.temperature, 2)}`,
    `Umidade: ${formatValue(column.climate.humidity, 2)}`,
    ...timeLines(time),
    ...settlementLines(position, settlement),
  ];
}

export class DebugOverlay {
  constructor(panel, describeColumn, describeTime = () => null, findSettlement = () => null) {
    this.panel = panel;
    this.describeColumn = describeColumn;
    this.describeTime = describeTime;
    this.findSettlement = findSettlement;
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
    const settlement = this.findSettlement(position.x, position.z);
    this.panel.render(formatDebugLines(position, column, this.describeTime(), settlement));
  }
}
