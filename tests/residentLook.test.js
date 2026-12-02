import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Profession } from '../src/society/professions.js';
import { PROFESSION_OUTFITS, residentLook } from '../src/appearance/professionOutfits.js';
import { avatarBlueprint } from '../src/appearance/avatarBlueprint.js';
import { describeResident } from '../src/hud/residentLabel.js';
import { Routine } from '../src/npc/schedule.js';
import { SocietyAtlas } from '../src/society/societyAtlas.js';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';

const generator = new ChunkGenerator(12345, 64);
const atlas = new SocietyAtlas(12345, generator);

function sampleResidents() {
  const people = [];
  for (let x = -2; x < 2; x += 1) for (let z = -2; z < 2; z += 1) {
    atlas.region(x, z).settlements.forEach((settlement) => people.push(...atlas.residents(settlement)));
  }
  return people;
}

test('toda profissão tem uma roupa própria', () => {
  Object.values(Profession).forEach((profession) => assert.ok(PROFESSION_OUTFITS[profession], profession));
});

test('o visual do morador vem da espécie, da aparência sorteada e da profissão', () => {
  const people = sampleResidents();
  assert.ok(people.length > 20);
  people.forEach((npc) => {
    const look = residentLook(npc);
    assert.equal(look.outfit, PROFESSION_OUTFITS[npc.profession].outfit);
    assert.ok(avatarBlueprint(look).parts.length > 0);
  });
});

test('a etiqueta mostra nome, profissão, espécie e o que o morador está fazendo', () => {
  const [npc] = sampleResidents();
  const text = describeResident({ npc, activity: Routine.PATROL });
  assert.equal(text.name, `${npc.name.given} ${npc.name.family}`);
  assert.match(text.detail, /fazendo a ronda$/);
});
