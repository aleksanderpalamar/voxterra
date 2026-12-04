import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Species } from '../src/character/species.js';
import { Culture } from '../src/society/cultures.js';
import { ResidentAgent } from '../src/npc/residentAgent.js';
import { Routine, Place } from '../src/npc/schedule.js';
import { gazeTarget, GUARD_WATCH_RADIUS } from '../src/npc/gaze.js';
import { avoidanceDirection } from '../src/npc/avoidance.js';
import { placePoint } from '../src/npc/places.js';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { regionOf } from '../src/society/regions.js';

const PLAN = Object.freeze({ settlementId: 's', culture: Culture.DEEP_HOLD, buildings: [], well: { minX: 100, minZ: 100, padY: 5 } });
const BODY = Object.freeze({ width: 0.6, height: 1.8 });

function resident(species, profession, x, z, activity = Routine.REST) {
  const agent = new ResidentAgent({ id: `${species}-${x}-${z}`, species, size: 'medium', profession }, PLAN, { x, y: 5, z });
  agent.activity = activity;
  return agent;
}

const visitor = (species, x, z) => ({ position: { x, y: 5, z }, body: BODY, species });

test('o guarda acompanha com o olhar o forasteiro que passa perto, mas não quem é da terra', () => {
  const guard = resident(Species.DWARF, 'guard', 0, 0);
  assert.deepEqual(gazeTarget(guard, [visitor(Species.ELF, 6, 0)]), { x: 6, y: 5, z: 0 });
  assert.equal(gazeTarget(guard, [visitor(Species.DWARF, 6, 0)]), null);
  assert.equal(gazeTarget(guard, [visitor(Species.ELF, GUARD_WATCH_RADIUS + 2, 0)]), null);
});

test('um morador comum só repara no forasteiro quando ele chega bem perto', () => {
  const smith = resident(Species.DWARF, 'artisan', 0, 0);
  assert.equal(gazeTarget(smith, [visitor(Species.ELF, 6, 0)]), null);
  assert.notEqual(gazeTarget(smith, [visitor(Species.ELF, 3, 0)]), null);
});

test('na praça, o morador se vira para a companhia mais próxima', () => {
  const talker = resident(Species.DWARF, 'artisan', 0, 0, Routine.SOCIAL);
  const friend = resident(Species.GNOME, 'artisan', 0, 2, Routine.SOCIAL);
  assert.deepEqual(gazeTarget(talker, [talker, friend]), friend.position);
  talker.step(0.05, { move: () => ({ grounded: true, blockedHorizontally: false }) }, () => 5, [talker, friend]);
  assert.ok(Math.abs(Math.cos(talker.yaw) + 1) < 1e-9 && Math.abs(Math.sin(talker.yaw)) < 1e-9, 'olha para onde está o amigo');
});

test('o morador abre mais espaço para um forasteiro do que para alguém do seu povo', () => {
  const walker = resident(Species.DWARF, 'artisan', 0, 0);
  const east = { x: 1, z: 0 };
  const beside = (species) => [{ ...visitor(species, 1.2, 0.95), npc: undefined }];
  assert.deepEqual(avoidanceDirection(walker, east, beside(Species.DWARF)), east);
  assert.notDeepEqual(avoidanceDirection(walker, east, beside(Species.ELF)), east);
});

test('na praça, moradores da mesma espécie se juntam num grupo, longe das outras espécies', () => {
  const generator = new ChunkGenerator(47, 96);
  const { regionX, regionZ } = regionOf(-949, -95);
  const settlement = generator.settlements.atlas.region(regionX, regionZ).settlements.find((s) => s.name === 'Kadukar');
  const plan = generator.settlements.plan(settlement);
  const at = (species, index) => placePoint(plan, { id: `x${index}`, index, species }, Place.PLAZA, 12);
  const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const dwarves = [0, 1, 2, 3, 4].map((index) => at(Species.DWARF, index));
  const elves = [0, 1, 2, 3, 4].map((index) => at(Species.ELF, index));
  const spread = (group) => Math.max(...group.flatMap((a) => group.map((b) => gap(a, b))));
  const center = (group) => ({ x: group.reduce((s, p) => s + p.x, 0) / group.length, z: group.reduce((s, p) => s + p.z, 0) / group.length });
  assert.ok(spread(dwarves) <= 6, `anões espalhados em ${spread(dwarves)}`);
  assert.ok(gap(center(dwarves), center(elves)) > spread(dwarves), 'os grupos ficam separados');
});
