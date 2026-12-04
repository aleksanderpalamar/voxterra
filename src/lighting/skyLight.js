import { srgbToLinear } from './albedo.js';

const NEUTRAL_SHARE = 0.55;
const SKY_GAIN = 0.62;
const FALLBACK_SHARE = 0.62;

function linearColor(hex) {
  return [16, 8, 0].map((shift) => srgbToLinear((hex >> shift) & 0xff));
}

function softened(hex, intensity) {
  return linearColor(hex).map((value) => (value * (1 - NEUTRAL_SHARE) + NEUTRAL_SHARE) * intensity);
}

export function skyLight({ zenith, horizon, ambient, hemisphere }) {
  const intensity = (ambient + hemisphere) * SKY_GAIN;
  const top = softened(zenith, intensity);
  const side = softened(horizon, intensity);
  return Object.freeze({
    zenith: top,
    horizon: side,
    ambient: top.map((value, channel) => ((value + side[channel]) / 2) * FALLBACK_SHARE),
  });
}

export function skyReflection({ zenith, horizon }) {
  return Object.freeze({ zenith: linearColor(zenith), horizon: linearColor(horizon) });
}
