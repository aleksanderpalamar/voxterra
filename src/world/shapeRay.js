function slab(origin, direction, low, high) {
  if (direction === 0) return origin >= low && origin <= high ? [-Infinity, Infinity] : null;
  const a = (low - origin) / direction;
  const b = (high - origin) / direction;
  return [Math.min(a, b), Math.max(a, b)];
}

function hitsBox({ min, max }, [cx, cy, cz], origin, direction) {
  const spans = [
    slab(origin.x, direction.x, cx + min[0], cx + max[0]),
    slab(origin.y, direction.y, cy + min[1], cy + max[1]),
    slab(origin.z, direction.z, cz + min[2], cz + max[2]),
  ];
  if (spans.includes(null)) return false;
  const enter = Math.max(...spans.map(([low]) => low));
  const leave = Math.min(...spans.map(([, high]) => high));
  return enter <= leave && leave >= 0;
}

export function rayHitsShape(shape, cell, origin, direction) {
  return shape.some((box) => hitsBox(box, cell, origin, direction));
}
