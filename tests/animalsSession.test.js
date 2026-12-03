import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AnimalsSession } from '../src/game/animalsSession.js';
import { ProduceLedger } from '../src/animals/produceLedger.js';
import { OwnedAnimals } from '../src/animals/ownedAnimals.js';
import { Species } from '../src/animals/species.js';
import { Inventory } from '../src/inventory/inventory.js';
import { InventoryNotice } from '../src/inventory/inventoryNotice.js';
import { Item } from '../src/inventory/items.js';

function setup(held = null) {
  const inventory = new Inventory({ hasBag: true });
  if (held !== null) inventory.add(held, 1);
  const spent = [];
  const session = {
    inventory,
    hotbar: { selectedItem: held },
    transact: (exchange) => exchange({ inventory, strength: 12 }),
    spend: (item) => { inventory.remove(item, 1); spent.push(item); },
  };
  const spawned = [];
  const notices = [];
  const owned = new OwnedAnimals();
  const simulation = { active: [], onAgentAdded() {}, onAgentRemoved() {}, spawn: (animal) => spawned.push(animal) };
  const animals = new AnimalsSession({
    simulation, view: {}, ledger: new ProduceLedger(), owned, inventory: session, clock: { totalHours: 50 }, onNotice: (notice) => notices.push(notice),
  });
  return { animals, inventory, owned, spawned, notices, spent };
}

test('E num animal mirado recolhe a produção; de novo, avisa que ele descansa', () => {
  const { animals, inventory, notices } = setup();
  assert.equal(animals.tendLookedAt(), false, 'sem animal mirado');
  animals.focused = { id: 'pen:0', species: Species.CHICKEN };
  assert.equal(animals.tendLookedAt(), true);
  assert.equal(inventory.count(Item.EGG), 1);
  animals.tendLookedAt();
  assert.deepEqual(notices, [InventoryNotice.ANIMAL_RESTING]);
});

test('soltar o animal comprado gasta o item e o põe no mundo, acima do bloco mirado', () => {
  const { animals, owned, spawned, spent } = setup(Item.SHEEP);
  const hit = { position: { x: 3, y: 29, z: -4 }, normal: { x: 0, y: 1, z: 0 } };
  assert.equal(animals.releaseHeld(hit), true);
  assert.deepEqual(spent, [Item.SHEEP]);
  assert.equal(owned.list.length, 1);
  assert.deepEqual(owned.list[0].spawn, { x: 3.5, y: 30, z: -3.5 });
  assert.equal(spawned[0], owned.list[0]);
  assert.equal(setup(Item.STONE).animals.releaseHeld(hit), false);
});
