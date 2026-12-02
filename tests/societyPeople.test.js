import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceProblem } from '../src/appearance/appearance.js';
import { skillBonus } from '../src/character/abilityCheck.js';
import { physiqueOf } from '../src/character/physique.js';
import { Skill } from '../src/character/skills.js';
import { Species } from '../src/character/species.js';
import { allowedSizes } from '../src/character/speciesChoices.js';
import { DiplomaticState } from '../src/social/diplomacy.js';
import { FactionRelations } from '../src/social/factionRelations.js';
import { InfluenceApproach, Willingness } from '../src/social/influence.js';
import { InfluenceLockouts } from '../src/social/influenceLockouts.js';
import { ReputationLedger } from '../src/social/reputationLedger.js';
import { EncounterOutcome, SocialEncounters } from '../src/social/socialEncounter.js';
import { Culture } from '../src/society/cultures.js';
import { GOVERNMENT_KINDS } from '../src/society/factions.js';
import { initialRelation } from '../src/society/initialRelations.js';
import { Bond, bondBetween } from '../src/society/npcBonds.js';
import { HOUSEHOLD_SIZE } from '../src/society/npcIdentity.js';
import { NpcGear, STAT_BLOCKS, StatBlock, statsOfBlock } from '../src/society/npcStatBlocks.js';
import { Profession } from '../src/society/professions.js';
import { SocietyAtlas } from '../src/society/societyAtlas.js';
import { Biome } from '../src/world/biomes.js';
import { countBy, stripedLand, uniformLand } from './societyFixtures.js';
import { BARD, sequence } from './socialFixtures.js';

const SEED = 4242;

function townsOf(atlas, regions = 4) {
  const towns = [];
  for (let rx = 0; rx < regions; rx += 1) for (let rz = 0; rz < regions; rz += 1) towns.push(...atlas.region(rx, rz).settlements);
  return towns;
}

test('os blocos de NPC seguem o SRD 5.2.1', () => {
  assert.deepEqual(Object.values(STAT_BLOCKS[StatBlock.COMMONER].abilityScores), [10, 10, 10, 10, 10, 10]);
  assert.equal(STAT_BLOCKS[StatBlock.GUARD].armorClass, 16);
  assert.equal(STAT_BLOCKS[StatBlock.GUARD].hitPoints, 11);
  assert.deepEqual(STAT_BLOCKS[StatBlock.NOBLE].skills, { deception: 5, insight: 4, persuasion: 5 });
  assert.deepEqual(STAT_BLOCKS[StatBlock.SCOUT].gear, [NpcGear.LEATHER_ARMOR, NpcGear.LONGBOW, NpcGear.SHORTSWORD]);
  assert.equal(STAT_BLOCKS[StatBlock.PRIEST_ACOLYTE].abilityScores.strength, 14);
  const noble = statsOfBlock(StatBlock.NOBLE);
  assert.equal(skillBonus(noble, Skill.PERSUASION), 5);
  assert.equal(skillBonus(noble, Skill.INTIMIDATION), 3, 'sem perícia: só o Carisma 16');
});

test('o mesmo NPC é sempre gerado igual, e NPCs diferentes variam', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.PLAINS));
  const town = atlas.region(0, 0).settlements[0];
  assert.deepEqual(atlas.resident(town, 3), new SocietyAtlas(SEED, uniformLand(Biome.PLAINS)).resident(town, 3));
  const names = new Set(atlas.residents(town).map((npc) => `${npc.name.given} ${npc.name.family}`));
  assert.ok(names.size > town.population / 2);
  assert.equal(atlas.resident(town, town.population), null);
  assert.equal(atlas.resident(town, -1), null);
});

test('cada NPC tem identidade completa e válida para o resto do jogo', () => {
  const atlas = new SocietyAtlas(SEED, stripedLand());
  townsOf(atlas).flatMap((town) => atlas.residents(town)).forEach((npc) => {
    assert.ok(npc.name.given.length > 1 && npc.name.family.length > 1);
    assert.ok(allowedSizes(npc.species).includes(npc.size));
    assert.equal(appearanceProblem({ species: npc.species, lineage: npc.lineage, appearance: npc.appearance }), null);
    assert.ok(physiqueOf(npc.species, npc.size).height > 0);
    assert.ok(npc.personality.temperament && npc.personality.ideal);
    assert.ok(npc.inventory.length >= 1);
    assert.equal(npc.affiliation.settlementId, npc.id.split(':').slice(0, 4).join(':'));
  });
});

test('o líder, os guardas e o sacerdote vêm primeiro; o resto trabalha nas atividades do povoado', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.PLAINS));
  const town = townsOf(atlas).find((settlement) => settlement.population >= 16);
  const people = atlas.residents(town);
  assert.equal(people[0].profession, Profession.LEADER);
  assert.equal(people[0].statBlock, StatBlock.NOBLE);
  assert.equal(people[1].profession, Profession.GUARD);
  assert.ok(people.some((npc) => npc.profession === Profession.PRIEST));
  assert.ok(people.some((npc) => npc.profession === Profession.FARMER || npc.profession === Profession.HERDER));
  assert.ok(people.find((npc) => npc.profession === Profession.GUARD).inventory.includes(NpcGear.SPEAR));
});

test('a espécie segue a cultura como tendência, e qualquer espécie pode viver em qualquer sociedade', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.FOREST));
  const sylvan = townsOf(atlas, 8).filter((town) => town.culture === Culture.SYLVAN_CIRCLE);
  const people = sylvan.flatMap((town) => atlas.residents(town));
  const counts = countBy(people, 'species');
  const top = Object.entries(counts).sort(([, a], [, b]) => b - a)[0][0];
  assert.equal(top, Species.ELF);
  assert.equal(Object.keys(counts).length, Object.values(Species).length);
});

test('a família mora junta e divide o sobrenome', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.PLAINS));
  const town = atlas.region(0, 0).settlements[0];
  const people = atlas.residents(town);
  assert.equal(people[0].name.family, people[HOUSEHOLD_SIZE - 1].name.family);
  assert.equal(bondBetween(SEED, town, 0, HOUSEHOLD_SIZE - 1), Bond.FAMILY);
  assert.equal(bondBetween(SEED, town, 2, 2), null);
});

test('os laços entre NPCs são simétricos e determinísticos', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.PLAINS));
  const town = townsOf(atlas).find((settlement) => settlement.population >= 20);
  for (let a = 0; a < town.population; a += 1) {
    for (let b = 0; b < town.population; b += 1) assert.equal(bondBetween(SEED, town, a, b), bondBetween(SEED, town, b, a));
  }
  const all = atlas.residents(town).flatMap((npc) => atlas.bonds(town, npc.index));
  assert.ok(all.some(({ bond }) => bond === Bond.FRIEND));
});

test('povoados da mesma cultura na região formam uma facção com sede, metas, recursos e território', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.FOREST));
  townsOf(atlas, 6).forEach((town) => {
    const faction = atlas.faction(town);
    assert.ok(faction.territory.settlements.includes(town.id));
    assert.equal(faction.culture, town.culture);
    assert.equal(faction.kind, GOVERNMENT_KINDS[faction.government]);
    assert.equal(new Set(faction.goals).size, 2);
    Object.keys(town.resources).forEach((resource) => assert.ok(faction.resources[resource] >= town.resources[resource]));
    const seat = atlas.settlement(faction.territory.seat);
    faction.territory.settlements.map((id) => atlas.settlement(id)).forEach((member) => assert.ok(seat.population >= member.population));
  });
});

test('a relação inicial é simétrica, determinística e não usa a espécie', () => {
  const atlas = new SocietyAtlas(SEED, stripedLand());
  const factions = atlas.neighbourFactions(0, 0);
  assert.ok(factions.length >= 2);
  const [a, b] = factions;
  assert.equal(initialRelation(SEED, a, b), initialRelation(SEED, b, a));
  assert.equal(initialRelation(SEED, a, b), initialRelation(SEED, { ...a }, { ...b }));
  assert.ok(Math.abs(initialRelation(SEED, a, b)) <= 100);
});

test('as relações vizinhas são semeadas uma vez e não sobrescrevem o que mudou', () => {
  const atlas = new SocietyAtlas(SEED, stripedLand());
  const relations = atlas.seedRelations(new FactionRelations(), 0, 0);
  const pairs = relations.toJSON().length;
  assert.ok(pairs > 0);
  const [key] = relations.toJSON()[0];
  const [first, second] = JSON.parse(key);
  relations.establish(first, second, -100);
  atlas.seedRelations(relations, 0, 0);
  assert.equal(relations.between(first, second).state, DiplomaticState.WAR);
  assert.equal(relations.toJSON().length, pairs);
  const again = atlas.seedRelations(new FactionRelations(), 0, 0);
  assert.deepEqual(again.toJSON().filter(([k]) => k !== key), relations.toJSON().filter(([k]) => k !== key));
});

test('um NPC gerado serve de alvo para a Influence do núcleo social', () => {
  const atlas = new SocietyAtlas(SEED, uniformLand(Biome.PLAINS));
  const leader = atlas.resident(atlas.region(0, 0).settlements[0], 0);
  const social = new SocialEncounters({ roll: sequence(10), ledger: new ReputationLedger(), lockouts: new InfluenceLockouts() });
  const result = social.influence({ subject: 'player', stats: BARD }, leader,
    { id: 'audience', approach: InfluenceApproach.PERSUADE, willingness: Willingness.HESITANT }, 0);
  assert.equal(result.outcome, EncounterOutcome.COMPLIED);
  assert.equal(result.check.dc, 15);
});
