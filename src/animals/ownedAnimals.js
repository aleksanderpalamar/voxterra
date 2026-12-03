import { ANIMALS } from './species.js';

export const OWNED_RANGE = 5;

function isPoint(value) {
  return typeof value === 'object' && value !== null && ['x', 'y', 'z'].every((axis) => Number.isFinite(value[axis]));
}

function ownedAnimal(id, species, spawn) {
  const x = Math.floor(spawn.x);
  const z = Math.floor(spawn.z);
  return Object.freeze({
    id,
    species,
    spawn: Object.freeze({ x: spawn.x, y: spawn.y, z: spawn.z }),
    range: Object.freeze({ minX: x - OWNED_RANGE, minZ: z - OWNED_RANGE, maxX: x + OWNED_RANGE, maxZ: z + OWNED_RANGE }),
  });
}

function isSaved(entry) {
  return typeof entry === 'object' && entry !== null && typeof entry.id === 'string'
    && ANIMALS[entry.species] !== undefined && isPoint(entry.spawn);
}

export class OwnedAnimals {
  constructor(list = [], nextId = 1) {
    this.list = list;
    this.nextId = nextId;
  }

  adopt(species, position) {
    const animal = ownedAnimal(`owned:${this.nextId}`, species, position);
    this.nextId += 1;
    this.list.push(animal);
    return animal;
  }

  toJSON() {
    return { nextId: this.nextId, animals: this.list.map(({ id, species, spawn }) => ({ id, species, spawn })) };
  }

  static fromJSON(data) {
    if (typeof data !== 'object' || data === null || !Array.isArray(data.animals)) return new OwnedAnimals();
    const list = data.animals.filter(isSaved).map(({ id, species, spawn }) => ownedAnimal(id, species, spawn));
    const nextId = Number.isInteger(data.nextId) && data.nextId > list.length ? data.nextId : list.length + 1;
    return new OwnedAnimals(list, nextId);
  }
}
