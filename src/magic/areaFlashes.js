export const FLASH_SECONDS = 0.45;

export const FlashShape = Object.freeze({
  SPHERE: 'sphere',
  CUBE: 'cube',
  CONE: 'cone',
});

export class AreaFlashes {
  constructor() {
    this.list = [];
    this.nextId = 1;
  }

  add({ shape, origin, direction, size, color }) {
    this.list.push({ id: this.nextId, shape, origin: { ...origin }, direction: { ...direction }, size, color, age: 0 });
    this.nextId += 1;
  }

  update(dt) {
    this.list.forEach((flash) => { flash.age += dt; });
    this.list = this.list.filter(({ age }) => age < FLASH_SECONDS);
  }
}
