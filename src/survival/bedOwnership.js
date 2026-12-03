const KEY_PATTERN = /^-?\d+,-?\d+,-?\d+$/;

function keyOf({ x, y, z }) {
  return `${x},${y},${z}`;
}

export class BedOwnership {
  constructor(keys = []) {
    this.keys = new Set(keys);
  }

  claim(anchor) {
    this.keys.add(keyOf(anchor));
  }

  release(anchor) {
    this.keys.delete(keyOf(anchor));
  }

  owns(anchor) {
    return this.keys.has(keyOf(anchor));
  }

  toJSON() {
    return [...this.keys];
  }

  static fromJSON(data) {
    if (!Array.isArray(data)) return new BedOwnership();
    return new BedOwnership(data.filter((key) => typeof key === 'string' && KEY_PATTERN.test(key)));
  }
}
