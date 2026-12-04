import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { regionOf } from '../src/society/regions.js';
import { plazaCompanions } from '../src/society/companions.js';
import { Bond } from '../src/society/npcBonds.js';
import { placePoint } from '../src/npc/places.js';
import { Place } from '../src/npc/schedule.js';
import { isInWellHazard } from '../src/npc/plazaSafety.js';
import { Species } from '../src/character/species.js';

const people = [
  { index: 0, species: Species.DWARF }, { index: 1, species: Species.ELF },
  { index: 2, species: Species.DWARF }, { index: 3, species: Species.DWARF },
];
const bonds = { '0,1': Bond.FRIEND, '2,3': Bond.FRIEND, '0,2': Bond.FAMILY };
const bondOf = (a, b) => bonds[`${Math.min(a, b)},${Math.max(a, b)}`] ?? null;

test('só vira par de praça quem já se conhece e é de outra espécie; cada um com um par só', () => {
  const pairs = plazaCompanions(people, bondOf);
  assert.equal(pairs.get(0), 1);
  assert.equal(pairs.get(1), 0);
  assert.equal(pairs.has(2), false, 'amigos da mesma espécie já se juntam pela preferência');
  assert.equal(pairs.has(3), false);
});

const generator = new ChunkGenerator(47, 96);
const { regionX, regionZ } = regionOf(-85, -131);
const village = generator.settlements.atlas.region(regionX, regionZ).settlements.find((s) => s.name === 'Boldddeep');
const plan = generator.settlements.plan(village);
const residents = generator.settlements.atlas.residents(village);

test('em Boldddeep o plano já traz pares de conhecidos de espécies diferentes', () => {
  assert.ok(plan.companions.size >= 2);
  plan.companions.forEach((partner, index) => {
    assert.equal(plan.companions.get(partner), index);
    assert.notEqual(residents[index].species, residents[partner].species);
  });
});

test('às 18h os conhecidos se encontram lado a lado em algum momento, e longe da boca do poço', () => {
  const [first, second] = [...plan.companions.entries()][0].map((index) => residents[index]);
  const meetings = [18, 18.5, 19, 19.5].map((hour) => [placePoint(plan, first, Place.PLAZA, hour), placePoint(plan, second, Place.PLAZA, hour)]);
  const together = meetings.filter(([a, b]) => Math.hypot(a.x - b.x, a.z - b.z) <= 2.5);
  assert.ok(together.length >= 1, 'em pelo menos uma meia hora ficam juntos');
  assert.ok(together.length < meetings.length, 'no resto do tempo cada um fica com o seu grupo');
  meetings.flat().forEach((point) => assert.equal(isInWellHazard(plan, point.x, point.z), false));
});
