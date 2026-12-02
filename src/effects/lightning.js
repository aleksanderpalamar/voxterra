function lerp(a, b, t) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
}

export function lightningPath(from, to, segments, jitter, random) {
  return Array.from({ length: segments + 1 }, (_, index) => {
    const point = lerp(from, to, index / segments);
    if (index === 0 || index === segments) return point;
    const offset = () => (random() * 2 - 1) * jitter;
    return { x: point.x + offset(), y: point.y + offset(), z: point.z + offset() };
  });
}
