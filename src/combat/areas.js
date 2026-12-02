const BLOCK_HALF = 0.5;

function centerOf({ x, y, z }) {
  return { x: x + BLOCK_HALF, y: y + BLOCK_HALF, z: z + BLOCK_HALF };
}

function minus(a, b) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function horizontal({ x, z }) {
  const length = Math.hypot(x, z) || 1;
  return { x: x / length, y: 0, z: z / length };
}

export function sphereArea(center, radius) {
  return (block) => {
    const gaps = ['x', 'y', 'z'].map((axis) => Math.max(0, block[axis] - center[axis], center[axis] - (block[axis] + 1)));
    return Math.hypot(...gaps) <= radius;
  };
}

export function cubeArea(origin, direction, size) {
  const forward = horizontal(direction);
  const right = { x: -forward.z, y: 0, z: forward.x };
  return (block) => {
    const offset = minus(centerOf(block), origin);
    const along = dot(offset, forward);
    return along >= -BLOCK_HALF && along <= size + BLOCK_HALF
      && Math.abs(dot(offset, right)) <= size / 2 + BLOCK_HALF
      && Math.abs(offset.y) <= size / 2 + BLOCK_HALF;
  };
}

export function coneArea(origin, direction, length) {
  return (block) => {
    const offset = minus(centerOf(block), origin);
    const along = dot(offset, direction);
    if (along < 0 || along > length + BLOCK_HALF) return false;
    const across = Math.sqrt(Math.max(0, dot(offset, offset) - along * along));
    return across <= along / 2 + BLOCK_HALF;
  };
}

export function lineArea(origin, direction, length, width) {
  return (block) => {
    const offset = minus(centerOf(block), origin);
    const along = dot(offset, direction);
    if (along < -BLOCK_HALF || along > length + BLOCK_HALF) return false;
    const across = Math.sqrt(Math.max(0, dot(offset, offset) - along * along));
    return across <= width / 2 + BLOCK_HALF;
  };
}
