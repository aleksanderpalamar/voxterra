import { slotOf, windowAround, windowChunks, windowContains } from './voxelWindow.js';

const keyOf = (chunkX, chunkZ) => `${chunkX},${chunkZ}`;

export class VoxelSync {
  constructor() {
    this.window = null;
    this.center = null;
    this.pending = new Map();
  }

  get pendingCount() {
    return this.pending.size;
  }

  recenter(chunkX, chunkZ) {
    if (this.center?.chunkX === chunkX && this.center?.chunkZ === chunkZ) return;
    const previous = this.window;
    this.window = windowAround(chunkX, chunkZ);
    this.center = { chunkX, chunkZ };
    windowChunks(this.window)
      .filter((chunk) => previous === null || !windowContains(previous, chunk.chunkX, chunk.chunkZ))
      .forEach((chunk) => this.markChunk(chunk.chunkX, chunk.chunkZ));
  }

  markChunk(chunkX, chunkZ) {
    if (this.window === null || !windowContains(this.window, chunkX, chunkZ)) return;
    this.pending.set(keyOf(chunkX, chunkZ), { chunkX, chunkZ });
  }

  drain(budget) {
    const ready = [...this.pending.values()].filter((chunk) => windowContains(this.window, chunk.chunkX, chunk.chunkZ));
    this.pending.clear();
    ready.sort((a, b) => this.distance(a) - this.distance(b));
    ready.slice(budget).forEach((chunk) => this.pending.set(keyOf(chunk.chunkX, chunk.chunkZ), chunk));
    return ready.slice(0, budget).map(({ chunkX, chunkZ }) => ({ chunkX, chunkZ, slotX: slotOf(chunkX), slotZ: slotOf(chunkZ) }));
  }

  distance({ chunkX, chunkZ }) {
    return Math.max(Math.abs(chunkX - this.center.chunkX), Math.abs(chunkZ - this.center.chunkZ));
  }
}
