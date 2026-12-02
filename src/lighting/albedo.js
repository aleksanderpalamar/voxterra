const CHANNELS = 4;
const ALPHA = 3;
const SIDE_WEIGHT = 4;
const FACE_WEIGHTS = Object.freeze({ top: 1, side: SIDE_WEIGHT, bottom: 1 });
const TOTAL_WEIGHT = Object.values(FACE_WEIGHTS).reduce((sum, weight) => sum + weight, 0);

export function srgbToLinear(byte) {
  const value = byte / 255;
  if (value <= 0.04045) return value / 12.92;
  return ((value + 0.055) / 1.055) ** 2.4;
}

export function averageLinearColor(pixels) {
  const sum = [0, 0, 0];
  let count = 0;
  for (let index = 0; index < pixels.length; index += CHANNELS) {
    if (pixels[index + ALPHA] === 0) continue;
    for (let channel = 0; channel < 3; channel++) sum[channel] += srgbToLinear(pixels[index + channel]);
    count += 1;
  }
  if (count === 0) return [0, 0, 0];
  return sum.map((value) => value / count);
}

export function blockAlbedo(faceColor) {
  const sum = [0, 0, 0];
  Object.entries(FACE_WEIGHTS).forEach(([face, weight]) => {
    faceColor(face).forEach((value, channel) => {
      sum[channel] += value * weight;
    });
  });
  return sum.map((value) => value / TOTAL_WEIGHT);
}
