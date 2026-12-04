import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Species } from '../src/character/species.js';
import { Culture } from '../src/society/cultures.js';
import { Trust } from '../src/social/localTrust.js';
import { ResidentAgent } from '../src/npc/residentAgent.js';
import { Routine } from '../src/npc/schedule.js';
import { CHAT_RADIUS, GUARD_WATCH_RADIUS, gazeTarget } from '../src/npc/gaze.js';
import { Regard, regardOf } from '../src/npc/regard.js';
import { avoidanceDirection } from '../src/npc/avoidance.js';

const PLAN = Object.freeze({ settlementId: 'vila-a', culture: Culture.DEEP_HOLD, buildings: [], well: { minX: 100, minZ: 100, padY: 5 }, companions: new Map([[1, 2], [2, 1]]) });
const BODY = Object.freeze({ width: 0.6, height: 1.8 });

function resident(index, species, profession, x, z, { activity = Routine.REST, plan = PLAN, household = 100 + index } = {}) {
  const agent = new ResidentAgent({ id: `r${index}`, index, species, size: 'medium', profession, household }, plan, { x, y: 5, z });
  agent.activity = activity;
  return agent;
}

const visitor = (species, x, z, trust = Trust.UNKNOWN) => ({ position: { x, y: 5, z }, body: BODY, species, trustIn: () => trust });

test('um morador local de outra espécie é vizinho: o guarda não o vigia', () => {
  const guard = resident(0, Species.DWARF, 'guard', 0, 0);
  const elf = resident(5, Species.ELF, 'artisan', 5, 0);
  assert.equal(regardOf(guard, elf), Regard.NEIGHBOUR);
  assert.equal(gazeTarget(guard, [guard, elf]), null);
});

test('um visitante desconhecido do mesmo povo é vigiado como qualquer desconhecido', () => {
  const guard = resident(0, Species.DWARF, 'guard', 0, 0);
  const dwarf = visitor(Species.DWARF, 6, 0);
  assert.equal(regardOf(guard, dwarf), Regard.UNKNOWN_VISITOR);
  assert.deepEqual(gazeTarget(guard, [dwarf]), dwarf.position);
  assert.equal(gazeTarget(guard, [visitor(Species.DWARF, GUARD_WATCH_RADIUS + 2, 0)]), null);
});

test('o guarda relaxa com o visitante que ganhou a confiança da vila, e só dessa vila', () => {
  const guard = resident(0, Species.DWARF, 'guard', 0, 0);
  const elsewhere = resident(0, Species.DWARF, 'guard', 0, 0, { plan: { ...PLAN, settlementId: 'vila-b' } });
  const traveller = { position: { x: 6, y: 5, z: 0 }, body: BODY, species: Species.ELF, trustIn: (id) => (id === 'vila-a' ? Trust.TRUSTED : Trust.UNKNOWN) };
  assert.equal(regardOf(guard, traveller), Regard.TRUSTED_VISITOR);
  assert.equal(gazeTarget(guard, [traveller]), null);
  assert.deepEqual(gazeTarget(elsewhere, [traveller]), traveller.position);
});

test('um morador comum só repara no desconhecido de perto, mas no malvisto já de longe', () => {
  const smith = resident(3, Species.DWARF, 'artisan', 0, 0);
  assert.equal(gazeTarget(smith, [visitor(Species.ELF, 6, 0)]), null);
  assert.notEqual(gazeTarget(smith, [visitor(Species.ELF, 3, 0)]), null);
  assert.notEqual(gazeTarget(smith, [visitor(Species.ELF, 6, 0, Trust.DISTRUSTED)]), null);
});

test('na praça, dois conhecidos de espécies diferentes se viram um para o outro, mesmo com outro vizinho mais perto', () => {
  const dwarf = resident(1, Species.DWARF, 'artisan', 0, 0, { activity: Routine.SOCIAL });
  const elf = resident(2, Species.ELF, 'artisan', 0, CHAT_RADIUS - 0.5, { activity: Routine.SOCIAL });
  const neighbour = resident(7, Species.DWARF, 'artisan', 1, 0, { activity: Routine.SOCIAL });
  assert.equal(regardOf(dwarf, elf), Regard.COMPANION);
  assert.deepEqual(gazeTarget(dwarf, [dwarf, neighbour, elf]), elf.position);
});

test('o morador abre mais espaço para um desconhecido do que para um vizinho de outra espécie', () => {
  const walker = resident(3, Species.DWARF, 'artisan', 0, 0);
  const east = { x: 1, z: 0 };
  const beside = (other) => [{ ...other, position: { x: 1.2, y: 5, z: 0.95 } }];
  assert.deepEqual(avoidanceDirection(walker, east, beside(resident(8, Species.ELF, 'artisan', 0, 0))), east);
  assert.notDeepEqual(avoidanceDirection(walker, east, beside(visitor(Species.DWARF, 0, 0))), east);
});
