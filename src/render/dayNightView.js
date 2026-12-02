import { keyLightDirection, moonDirection, sunDirection } from '../time/celestial.js';
import { skyAt } from '../time/skyPalette.js';

const DAY_AMBIENT = 0.75;
const MIN_OVERLAY_BRIGHTNESS = 0.35;

export function overlayBrightness(ambient) {
  return Math.min(Math.max(ambient / DAY_AMBIENT, MIN_OVERLAY_BRIGHTNESS), 1);
}

export class DayNightView {
  constructor({ context, lighting, sky, clouds, atmosphere }) {
    this.context = context;
    this.lighting = lighting;
    this.sky = sky;
    this.clouds = clouds;
    this.atmosphere = atmosphere;
  }

  apply(hour) {
    const palette = skyAt(hour);
    this.lighting.setKeyLight(keyLightDirection(hour), palette.lightColor, palette.lightIntensity);
    this.lighting.setFill(palette.ambient, palette.hemisphere);
    this.sky.setColors(palette.zenith, palette.horizon);
    this.sky.setBodies(sunDirection(hour), moonDirection(hour), palette.stars);
    this.clouds.setColor(palette.clouds);
    const brightness = overlayBrightness(palette.ambient);
    this.atmosphere.setAir(palette.horizon, brightness);
    this.context.setOverlayBrightness(brightness);
  }
}
