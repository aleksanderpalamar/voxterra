import { HOURS_PER_DAY } from './worldClock.js';

function frame(hour, values) {
  return Object.freeze({ hour, ...values });
}

const NIGHT = Object.freeze({
  zenith: 0x050a1c, horizon: 0x0f1b36, lightColor: 0x9fb4e8, lightIntensity: 0.35,
  ambient: 0.2, hemisphere: 0.28, clouds: 0x3a4560, stars: 1,
});
const DAWN = Object.freeze({
  zenith: 0x4a6aa8, horizon: 0xf0a56c, lightColor: 0xffc48a, lightIntensity: 0.6,
  ambient: 0.45, hemisphere: 0.5, clouds: 0xf2c6a8, stars: 0.15,
});
const DAY = Object.freeze({
  zenith: 0x3d7bd9, horizon: 0xa9d3f5, lightColor: 0xfff2dc, lightIntensity: 2.3,
  ambient: 0.75, hemisphere: 0.85, clouds: 0xffffff, stars: 0,
});
const DUSK = Object.freeze({
  zenith: 0x3b4f8f, horizon: 0xe9825a, lightColor: 0xffa86b, lightIntensity: 0.6,
  ambient: 0.42, hemisphere: 0.48, clouds: 0xe7a184, stars: 0.2,
});

export const SKY_KEYFRAMES = Object.freeze([
  frame(0, NIGHT),
  frame(4.5, NIGHT),
  frame(6, DAWN),
  frame(8, DAY),
  frame(16.5, DAY),
  frame(18, DUSK),
  frame(19.5, NIGHT),
  frame(HOURS_PER_DAY, NIGHT),
]);

const COLOR_KEYS = Object.freeze(['zenith', 'horizon', 'lightColor', 'clouds']);
const NUMBER_KEYS = Object.freeze(['lightIntensity', 'ambient', 'hemisphere', 'stars']);

function channel(color, shift) {
  return (color >> shift) & 0xff;
}

export function mixColor(from, to, amount) {
  return [16, 8, 0].reduce((color, shift) => {
    const value = Math.round(channel(from, shift) + (channel(to, shift) - channel(from, shift)) * amount);
    return color | (value << shift);
  }, 0);
}

function wrapHour(hour) {
  return ((hour % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY;
}

export function skyAt(hour) {
  const time = wrapHour(hour);
  const index = SKY_KEYFRAMES.findIndex((keyframe) => keyframe.hour > time);
  const to = SKY_KEYFRAMES[index];
  const from = SKY_KEYFRAMES[index - 1];
  const amount = (time - from.hour) / (to.hour - from.hour);
  const colors = COLOR_KEYS.map((key) => [key, mixColor(from[key], to[key], amount)]);
  const numbers = NUMBER_KEYS.map((key) => [key, from[key] + (to[key] - from[key]) * amount]);
  return Object.freeze(Object.fromEntries([...colors, ...numbers]));
}
