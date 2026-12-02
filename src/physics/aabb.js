export function bodyBox(position, dimensions) {
  const halfWidth = dimensions.width / 2;
  return {
    minX: position.x - halfWidth,
    minY: position.y,
    minZ: position.z - halfWidth,
    maxX: position.x + halfWidth,
    maxY: position.y + dimensions.height,
    maxZ: position.z + halfWidth,
  };
}

export function blockBox(x, y, z) {
  return { minX: x, minY: y, minZ: z, maxX: x + 1, maxY: y + 1, maxZ: z + 1 };
}

export function boxesOverlap(a, b) {
  return a.minX < b.maxX && a.maxX > b.minX
    && a.minY < b.maxY && a.maxY > b.minY
    && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

export function anyCellInBox(box, predicate) {
  const maxX = Math.ceil(box.maxX) - 1;
  const maxY = Math.ceil(box.maxY) - 1;
  const maxZ = Math.ceil(box.maxZ) - 1;
  for (let y = Math.floor(box.minY); y <= maxY; y++) {
    for (let z = Math.floor(box.minZ); z <= maxZ; z++) {
      for (let x = Math.floor(box.minX); x <= maxX; x++) {
        if (predicate(x, y, z)) return true;
      }
    }
  }
  return false;
}

function slab(origin, direction, min, max) {
  if (Math.abs(direction) < 1e-9) return origin >= min && origin <= max ? [-Infinity, Infinity] : null;
  const first = (min - origin) / direction;
  const second = (max - origin) / direction;
  return first < second ? [first, second] : [second, first];
}

export function rayBoxDistance(origin, direction, box) {
  let near = 0;
  let far = Infinity;
  for (const [axis, low, high] of [['x', 'minX', 'maxX'], ['y', 'minY', 'maxY'], ['z', 'minZ', 'maxZ']]) {
    const range = slab(origin[axis], direction[axis], box[low], box[high]);
    if (range === null) return null;
    near = Math.max(near, range[0]);
    far = Math.min(far, range[1]);
    if (near > far) return null;
  }
  return near;
}
