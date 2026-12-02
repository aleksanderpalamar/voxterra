export const PROBE_SIZE = 64;
export const PROBE_ATLAS_COLUMNS = 8;
const HALF_PROBES = PROBE_SIZE / 2;

export function probeOrigin(position) {
  return Object.freeze({
    x: Math.floor(position.x) - HALF_PROBES,
    y: 0,
    z: Math.floor(position.z) - HALF_PROBES,
  });
}
