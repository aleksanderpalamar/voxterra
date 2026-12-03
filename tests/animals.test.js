import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANIMALS, Species, speciesOfItem } from '../src/animals/species.js';
import { HERD_SIZE, penHerds } from '../src/animals/herds.js';
import { AnimalAgent } from '../src/animals/animalAgent.js';
import { TendOutcome, ProduceLedger } from '../src/animals/produceLedger.js';
import { OWNED_RANGE, OwnedAnimals } from '../src/animals/ownedAnimals.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { Inventory } from '../src/inventory/inventory.js';
import { ITEMS, Item } from '../src/inventory/items.js';
import { ITEM_PRICES } from '../src/trade/prices.js';
import { CATALOGS } from '../src/trade/catalogs.js';
import { Profession } from '../src/society/professions.js';
import { BuildingKind } from '../src/settlement/architectureStyles.js';

test('ovelha dá lã, vaca dá leite e galinha dá ovo; o pastor vende os três', () => {
  assert.equal(ANIMALS[Species.SHEEP].product, Item.WOOL);
  assert.equal(ANIMALS[Species.COW].product, Item.MILK);
  assert.equal(ANIMALS[Species.CHICKEN].product, Item.EGG);
  Object.values(ANIMALS).forEach(({ item, product }) => {
    assert.equal(ITEMS[item].block, null);
    assert.equal(ITEMS[item].maxStack, 1);
    assert.notEqual(ITEM_PRICES[item], undefined);
    assert.notEqual(ITEM_PRICES[product], undefined);
    assert.ok(CATALOGS[Profession.HERDER].includes(item));
  });
  assert.equal(speciesOfItem(Item.SHEEP), Species.SHEEP);
  assert.equal(speciesOfItem(Item.STONE), null);
});

const PEN = Object.freeze({ kind: BuildingKind.PEN, minX: 10, minZ: 20, width: 9, depth: 7, padY: 30, style: { raise: 0 } });

test('cada curral tem um rebanho que nasce do lado de dentro da cerca', () => {
  const plan = { settlementId: 'v1', buildings: [{ ...PEN, kind: BuildingKind.HOUSE }, PEN] };
  const herds = penHerds(plan);
  assert.equal(herds.length, HERD_SIZE);
  assert.deepEqual(penHerds(plan), herds, 'determinístico');
  assert.equal(new Set(herds.map(({ id }) => id)).size, HERD_SIZE);
  herds.forEach(({ species, range, spawn }) => {
    assert.ok(Object.values(Species).includes(species));
    assert.deepEqual(range, { minX: 11, minZ: 21, maxX: 17, maxZ: 25 });
    assert.ok(spawn.x >= 11 && spawn.x <= 18 && spawn.z >= 21 && spawn.z <= 26);
    assert.equal(spawn.y, 31);
  });
  assert.deepEqual(penHerds({ settlementId: 'v2', buildings: [] }), []);
});

function flatWorldWithFence(range) {
  return new VoxelCollider((x, y, z) => {
    if (y < 31) return true;
    const fence = x === range.minX - 1 || x === range.maxX + 1 || z === range.minZ - 1 || z === range.maxZ + 1;
    return y === 31 && fence;
  });
}

test('o animal passeia pelo cercado sem pular a cerca', () => {
  const range = { minX: 11, minZ: 21, maxX: 17, maxZ: 25 };
  const collider = flatWorldWithFence(range);
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const animal = new AnimalAgent({ id: 'a', species: Species.SHEEP, range, spawn: { x: 14.5, y: 31, z: 23.5 } });
  const visited = new Set();
  for (let t = 0; t < 120; t += 0.05) {
    animal.step(0.05, collider, random);
    visited.add(`${Math.floor(animal.position.x)},${Math.floor(animal.position.z)}`);
    assert.ok(animal.position.x > range.minX - 0.01 && animal.position.x < range.maxX + 1.01);
    assert.ok(animal.position.z > range.minZ - 0.01 && animal.position.z < range.maxZ + 1.01);
    assert.ok(animal.position.y < 31.5, 'não pula');
  }
  assert.ok(visited.size >= 6, `andou por ${visited.size} blocos`);
});

test('recolher a produção dá o item e depois o animal descansa', () => {
  const ledger = new ProduceLedger();
  const inventory = new Inventory({ hasBag: true });
  const sheep = { id: 's1', species: Species.SHEEP };
  assert.equal(ledger.tend(sheep, inventory, 15, 100), TendOutcome.COLLECTED);
  assert.equal(inventory.count(Item.WOOL), 1);
  assert.equal(ledger.tend(sheep, inventory, 15, 110), TendOutcome.RESTING);
  assert.equal(ledger.tend(sheep, inventory, 15, 100 + ANIMALS[Species.SHEEP].restHours), TendOutcome.COLLECTED);
  const full = new Inventory();
  full.slots.fill({ item: Item.STONE, count: 32 });
  assert.equal(ledger.tend({ id: 'c1', species: Species.COW }, full, 15, 0), TendOutcome.NO_SPACE);
  const restored = ProduceLedger.fromJSON(JSON.parse(JSON.stringify(ledger.toJSON())));
  assert.equal(restored.tend(sheep, inventory, 15, 140), TendOutcome.RESTING);
  assert.equal(ProduceLedger.fromJSON('x').tend(sheep, inventory, 15, 0), TendOutcome.COLLECTED);
});

test('o animal solto pelo jogador fica por perto e é lembrado ao salvar', () => {
  const owned = new OwnedAnimals();
  const animal = owned.adopt(Species.COW, { x: 4.5, y: 30, z: -2.5 });
  assert.deepEqual(animal.range, { minX: 4 - OWNED_RANGE, minZ: -3 - OWNED_RANGE, maxX: 4 + OWNED_RANGE, maxZ: -3 + OWNED_RANGE });
  owned.adopt(Species.CHICKEN, { x: 0, y: 30, z: 0 });
  const restored = OwnedAnimals.fromJSON(JSON.parse(JSON.stringify(owned.toJSON())));
  assert.deepEqual(restored.list.map(({ id, species }) => [id, species]), owned.list.map(({ id, species }) => [id, species]));
  assert.notEqual(restored.adopt(Species.SHEEP, { x: 0, y: 30, z: 0 }).id, animal.id);
  assert.deepEqual(OwnedAnimals.fromJSON([{ species: 'dragon' }, 3]).list, []);
});
