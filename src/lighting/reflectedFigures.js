export const MAX_REFLECTED_FIGURES = 16;
export const MAX_REFLECTED_PARTS = 192;
export const PART_TEXELS = 5;
export const PART_STRIDE = PART_TEXELS * 4;

const INVERSE_FLOATS = 12;
const HALF_OFFSET = 12;
const TINT_OFFSET = 16;

export function createFigureTable() {
  return new Float32Array(MAX_REFLECTED_PARTS * PART_STRIDE);
}

function writePart(table, row, { inverse, half, albedo, glow }) {
  const at = row * PART_STRIDE;
  table.set(inverse.slice(0, INVERSE_FLOATS), at);
  table.set(half, at + HALF_OFFSET);
  table.set([...albedo, glow], at + TINT_OFFSET);
}

export function packFigures(figures, table) {
  const ranges = [];
  let row = 0;
  for (const { parts, min, max } of figures) {
    if (ranges.length === MAX_REFLECTED_FIGURES || row + parts.length > MAX_REFLECTED_PARTS) break;
    if (parts.length === 0) continue;
    parts.forEach((part, index) => writePart(table, row + index, part));
    ranges.push({ start: row, count: parts.length, min, max });
    row += parts.length;
  }
  return ranges;
}

function horizontalDistanceSquared(anchor, origin) {
  return (anchor.x - origin.x) ** 2 + (anchor.z - origin.z) ** 2;
}

export function nearestFirst(figures, origin) {
  return [...figures].sort((a, b) => horizontalDistanceSquared(a.anchor, origin) - horizontalDistanceSquared(b.anchor, origin));
}
