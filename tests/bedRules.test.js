import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';
import { BlockType } from '../src/world/blockTypes.js';
import { bedAnchor, bedPartner } from '../src/world/beds.js';
import { Item } from '../src/inventory/items.js';
import { BedSession } from '../src/game/bedSession.js';
import { InventorySession } from '../src/game/inventorySession.js';
import { createBedOwnership, createBedRules } from '../src/game/bedRules.js';
import { BedAccess } from '../src/survival/sleep.js';
import { SocialMemory } from '../src/social/socialMemory.js';
import { WorldClock } from '../src/time/worldClock.js';
import { residentBedsOf } from '../src/settlement/residentBeds.js';

const generator = new ChunkGenerator(47, 96);
const builder = generator.settlements;
const village = builder.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = builder.plan(village);
const residentBed = plan.buildings.flatMap(residentBedsOf)[0];
const FAR_AWAY = Object.freeze({ minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 2, maxZ: 1 });
const RIM_HIT = Object.freeze({ position: { x: plan.well.minX, y: plan.well.padY + 1, z: plan.well.minZ }, normal: { x: 0, y: 1, z: 0 } });
const PLAYER_FOOT = Object.freeze({ x: plan.well.minX, y: plan.well.padY + 2, z: plan.well.minZ });

function setup(saved = null) {
  const edits = new Map();
  const world = {
    contains: () => true,
    getBlock: (x, y, z) => edits.get(`${x},${y},${z}`) ?? generator.generate(chunkCoordinate(x), chunkCoordinate(z)).getBlock(x, y, z),
    setBlock: (x, y, z, block) => edits.set(`${x},${y},${z}`, block),
  };
  let source = () => null;
  const ownership = createBedOwnership({ saved, autosave: { setBedsSource: (read) => { source = read; } } });
  const memory = new SocialMemory();
  const clock = new WorldClock();
  const rules = createBedRules({ ownership, builder, memory, clock, getBlock: (x, y, z) => world.getBlock(x, y, z) });
  const inventory = new InventorySession({ world, onNotice: () => {} });
  inventory.strength = 15;
  const beds = new BedSession({ inventory, world, ownership });
  return { world, rules, inventory, beds, memory, clock, ownership, save: () => source() };
}

function buyAndPlace({ inventory, beds }) {
  inventory.inventory.add(Item.BED, 1);
  inventory.hotbar.assign(0, Item.BED);
  inventory.hotbar.select(0);
  beds.placeHeld(RIM_HIT, FAR_AWAY, { x: 1, y: -0.3, z: 0 });
}

const halves = (world, foot) => [foot, bedPartner(world.getBlock(foot.x, foot.y, foot.z), foot).position];

test('a cama comprada e posta dentro de Boldddeep é do jogador nas duas metades, sem hospedagem', () => {
  const context = setup();
  buyAndPlace(context);
  assert.equal(context.world.getBlock(PLAYER_FOOT.x, PLAYER_FOOT.y, PLAYER_FOOT.z), BlockType.BED_FOOT_EAST);
  halves(context.world, PLAYER_FOOT).forEach((half) => assert.equal(context.rules.accessAt(half), BedAccess.OWN));
  assert.equal(context.rules.shelters({ x: PLAYER_FOOT.x + 0.5, y: PLAYER_FOOT.y, z: PLAYER_FOOT.z + 1.5 }), true, 'descanso longo liberado ao lado dela');
});

test('a cama de um morador pede hospedagem nas duas metades; com hospedagem, serve', () => {
  const context = setup();
  [residentBed.head, residentBed.foot].forEach((half) => assert.equal(context.rules.accessAt(half), BedAccess.RESIDENT));
  assert.equal(context.rules.shelters({ x: residentBed.head.x + 0.5, y: residentBed.head.y, z: residentBed.head.z + 0.5 }), false);
  context.memory.lodging.grant(village.id, context.clock.totalHours);
  [residentBed.head, residentBed.foot].forEach((half) => assert.equal(context.rules.accessAt(half), BedAccess.LODGED));
});

test('a propriedade sobrevive a salvar e recarregar o mundo', () => {
  const first = setup();
  buyAndPlace(first);
  const saved = JSON.parse(JSON.stringify({ beds: first.save() }));
  const reloaded = setup(saved);
  assert.equal(reloaded.ownership.owns(PLAYER_FOOT), true);
});

test('quebrar a cama apaga a propriedade; outra cama na mesma coordenada não herda nada', () => {
  const context = setup();
  buyAndPlace(context);
  context.inventory.breakAt(bedPartner(BlockType.BED_FOOT_EAST, PLAYER_FOOT).position);
  assert.equal(context.ownership.owns(PLAYER_FOOT), false);
  assert.equal(context.inventory.inventory.count(Item.BED), 1, 'a cama volta para a mochila, sem duplicar');
  context.ownership.claim(residentBed.foot);
  context.inventory.breakAt(residentBed.head);
  assert.equal(context.ownership.owns(residentBed.foot), false);
});

test('jogador que quebra a cama de um morador e põe a sua no mesmo lugar passa a ter a cama', () => {
  const context = setup();
  context.ownership.claim(bedAnchor(context.world.getBlock(residentBed.foot.x, residentBed.foot.y, residentBed.foot.z), residentBed.foot));
  assert.equal(context.rules.accessAt(residentBed.head), BedAccess.OWN);
});

test('save antigo: cama em lugar onde o povoado nunca gera cama é do jogador; a gerada continua do morador', () => {
  const context = setup();
  context.world.setBlock(PLAYER_FOOT.x, PLAYER_FOOT.y, PLAYER_FOOT.z, BlockType.BED_FOOT_EAST);
  context.world.setBlock(PLAYER_FOOT.x + 1, PLAYER_FOOT.y, PLAYER_FOOT.z, BlockType.BED_HEAD_EAST);
  assert.deepEqual(context.ownership.toJSON(), []);
  assert.equal(context.rules.accessAt(PLAYER_FOOT), BedAccess.OWN);
  assert.equal(context.rules.accessAt(residentBed.foot), BedAccess.RESIDENT);
});
