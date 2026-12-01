export function formatStashHint(nearest) {
  if (nearest === null) return null;
  const blocks = Math.max(1, Math.round(nearest.distance));
  const { x, z } = nearest.position;
  return `Pertences: ${blocks} ${blocks === 1 ? 'bloco' : 'blocos'} · X ${Math.floor(x)}, Z ${Math.floor(z)}`;
}
