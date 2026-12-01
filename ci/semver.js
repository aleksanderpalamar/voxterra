const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function parseVersion(text) {
  const match = VERSION_PATTERN.exec(text);
  if (!match) return null;
  return match.slice(1).map(Number);
}

export function compareVersions(left, right) {
  const index = left.findIndex((part, i) => part !== right[i]);
  if (index === -1) return 0;
  return Math.sign(left[index] - right[index]);
}
