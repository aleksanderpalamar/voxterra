export const HOTBAR_SIZE = 5;

export class Hotbar {
  constructor(entries = []) {
    this.entries = Array.from({ length: HOTBAR_SIZE }, (_, index) => entries[index] ?? null);
    this.selectedIndex = 0;
    this.listeners = [];
  }

  get selectedItem() {
    return this.entries[this.selectedIndex];
  }

  get size() {
    return this.entries.length;
  }

  replace(entries) {
    this.entries = Array.from({ length: HOTBAR_SIZE }, (_, index) => entries[index] ?? null);
    this.notify();
  }

  retain(keep) {
    const entries = this.entries.map((entry) => (entry !== null && !keep(entry) ? null : entry));
    if (entries.every((entry, index) => entry === this.entries[index])) return;
    this.entries = entries;
    this.notify();
  }

  isValid(index) {
    return Number.isInteger(index) && index >= 0 && index < this.entries.length;
  }

  assign(index, item) {
    if (!this.isValid(index)) return false;
    this.entries = this.entries.map((entry) => (entry === item ? null : entry));
    this.entries[index] = item;
    this.notify();
    return true;
  }

  select(index) {
    if (!this.isValid(index)) return false;
    this.selectedIndex = index;
    this.notify();
    return true;
  }

  cycle(offset) {
    const count = this.entries.length;
    return this.select((((this.selectedIndex + offset) % count) + count) % count);
  }

  onChange(listener) {
    this.listeners.push(listener);
  }

  notify() {
    this.listeners.forEach((listener) => listener(this.selectedIndex, this.selectedItem));
  }

  snapshot() {
    return [...this.entries];
  }
}
