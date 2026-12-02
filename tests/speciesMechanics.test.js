import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ability } from '../src/character/abilities.js';
import { CharacterClass } from '../src/character/classes.js';
import { DraconicAncestry, FiendishLegacy, GnomeLineage, Species, UtilitySpell, resolveSpeciesTraits } from '../src/character/species.js';
import { BREATH_AREAS, BreathShape, breathDice, breathSaveDC } from '../src/combat/breathWeapon.js';
import { CombatReport } from '../src/combat/combatReport.js';
import { lineArea } from '../src/combat/areas.js';
import { CombatSession } from '../src/game/combatSession.js';
import { SpellSource, spellbook } from '../src/magic/spellcasting.js';
import { Spell } from '../src/magic/spells.js';
import { RestKind } from '../src/survival/rest.js';
import { BlockType } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

const SCORES = Object.freeze({ strength: 14, dexterity: 12, constitution: 14, intelligence: 10, wisdom: 10, charisma: 16 });
const TIEFLING_FIGHTER = Object.freeze({
  ...RANGER, species: Species.TIEFLING, lineage: FiendishLegacy.INFERNAL, characterClass: CharacterClass.FIGHTER, subclass: 'champion',
  skillChoice: null, size: 'medium', spellAbility: Ability.CHARISMA, abilityScores: SCORES,
});
const DRAGONBORN = Object.freeze({ ...TIEFLING_FIGHTER, species: Species.DRAGONBORN, lineage: DraconicAncestry.RED, spellAbility: null });

test('traços das espécies novas seguem o SRD', () => {
  assert.deepEqual(resolveSpeciesTraits(Species.DRAGONBORN, DraconicAncestry.SILVER).resistances, ['cold']);
  assert.equal(resolveSpeciesTraits(Species.DRAGONBORN, DraconicAncestry.BLUE).breathDamage, 'lightning');
  assert.deepEqual(resolveSpeciesTraits(Species.TIEFLING, FiendishLegacy.CHTHONIC).cantrips, [Spell.CHILL_TOUCH]);
  assert.deepEqual(resolveSpeciesTraits(Species.TIEFLING, FiendishLegacy.ABYSSAL).resistances, ['poison']);
  assert.deepEqual(resolveSpeciesTraits(Species.TIEFLING, FiendishLegacy.INFERNAL).utilitySpells, [UtilitySpell.THAUMATURGY]);
  assert.deepEqual(resolveSpeciesTraits(Species.GNOME, GnomeLineage.ROCK).utilitySpells, [UtilitySpell.MENDING, UtilitySpell.PRESTIDIGITATION]);
  assert.equal(resolveSpeciesTraits(Species.GNOME, GnomeLineage.FOREST).darkvision, 60);
  assert.equal(resolveSpeciesTraits(Species.HALFLING, null).breathDamage, null);
  assert.equal(resolveSpeciesTraits(Species.DRAGONBORN, null), null);
});

test('o truque da espécie entra no grimório com a sua origem, sem repetir o da classe', () => {
  assert.deepEqual(spellbook(TIEFLING_FIGHTER), [{ id: Spell.FIRE_BOLT, source: SpellSource.SPECIES }]);
  const wizard = { ...TIEFLING_FIGHTER, characterClass: CharacterClass.WIZARD, subclass: 'evoker', cantrips: [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.SHOCKING_GRASP] };
  const sources = spellbook(wizard).filter(({ id }) => id === Spell.FIRE_BOLT);
  assert.deepEqual(sources, [{ id: Spell.FIRE_BOLT, source: SpellSource.CLASS }]);
});

function setup(character, { held = null, dummies = [{ x: 3, y: 0, z: 0 }], d20s = [] } = {}) {
  const keys = new Set(dummies.map(({ x, y, z }) => `${x},${y},${z}`));
  const world = { getBlock: (x, y, z) => (keys.has(`${x},${y},${z}`) ? BlockType.TRAINING_DUMMY : y < 0 ? BlockType.STONE : BlockType.AIR) };
  const queue = [...d20s];
  const reports = [];
  const visuals = [];
  const statuses = [];
  const inventory = { held, heldItem() { return this.held; }, count: () => 0, spend() {}, droppedItems: { drop() {} } };
  const combat = new CombatSession({
    world, inventory, roll: (sides) => (sides === 20 ? queue.shift() ?? 10 : Math.ceil(sides / 2)),
    onReport: (report) => reports.push(report), onVisual: (event) => visuals.push(event), onAbilityStatus: (text) => statuses.push(text),
  });
  combat.arm(character);
  return { combat, reports, visuals, statuses };
}

const VIEWER = Object.freeze({
  position: { x: 0.5, y: 0, z: 0.5 },
  eyePosition: () => ({ x: 0.5, y: 0.5, z: 0.5 }),
  lookDirection: () => ({ x: 1, y: 0, z: 0 }),
  bounds: () => ({ minX: 0.2, minY: 0, minZ: 0.2, maxX: 0.8, maxY: 1.8, maxZ: 0.8 }),
});

test('o Guerreiro tiefling lança Fire Bolt de mão vazia com o atributo do legado (CAR 16: +3 +2)', () => {
  const { combat, reports } = setup(TIEFLING_FIGHTER, { d20s: [8] });
  assert.equal(combat.casting.active.id, Spell.FIRE_BOLT);
  combat.useHeld(VIEWER, null);
  for (let t = 0; t < 1; t += 0.02) combat.update(0.02);
  assert.equal(reports[0].kind, CombatReport.ATTACK);
  assert.equal(reports[0].result.total, 13);
});

test('Chill Touch: ataque mágico corpo a corpo de 1d10 necrótico, com efeito de impacto', () => {
  const chthonic = { ...TIEFLING_FIGHTER, lineage: FiendishLegacy.CHTHONIC };
  const { combat, reports, visuals } = setup(chthonic, { dummies: [{ x: 1, y: 0, z: 0 }], d20s: [12] });
  combat.useHeld(VIEWER, null);
  assert.equal(reports[0].result.damageType, 'necrotic');
  assert.equal(reports[0].result.damage, 5);
  assert.equal(visuals[0].kind, 'impact');
});

test('o sopro do Dragonborn: cone de 15 pés, CD 8 + CON + proficiência, 1d10 e metade no sucesso', () => {
  const { combat, reports, visuals, statuses } = setup(DRAGONBORN, { dummies: [{ x: 2, y: 0, z: 0 }, { x: -3, y: 0, z: 0 }], d20s: [15] });
  assert.equal(statuses[0], 'R · Breath Weapon 2/2 (Shift+R em linha)');
  assert.equal(combat.breathe(VIEWER, BreathShape.CONE), true);
  const [report] = reports;
  assert.equal(report.kind, CombatReport.AREA);
  assert.equal(report.hits.length, 1);
  assert.equal(report.hits[0].save.dc, 12);
  assert.equal(report.hits[0].amount, 2);
  assert.deepEqual([visuals[0].kind, visuals[0].style], ['cone', 'fire']);
});

test('o sopro em linha alcança 30 pés; os usos acabam e voltam no descanso longo', () => {
  const { combat, reports } = setup(DRAGONBORN, { dummies: [{ x: 8, y: 0, z: 0 }] });
  combat.breathe(VIEWER, BreathShape.LINE);
  assert.equal(reports[0].hits.length, 1);
  combat.update(1.5);
  combat.breathe(VIEWER, BreathShape.LINE);
  combat.update(1.5);
  combat.breathe(VIEWER, BreathShape.LINE);
  assert.equal(reports.at(-1).kind, CombatReport.NO_BREATH);
  combat.rested(RestKind.LONG);
  assert.equal(combat.breath.uses.available, 2);
  assert.equal(setup(TIEFLING_FIGHTER).combat.breathe(VIEWER, BreathShape.CONE), false);
});

test('regras do sopro e da linha', () => {
  assert.deepEqual({ ...breathDice(1) }, { count: 1, sides: 10, bonus: 0 });
  assert.equal(breathDice(11).count, 3);
  assert.equal(breathSaveDC({ proficiencyBonus: 2, modifiers: { constitution: 3 } }), 13);
  assert.deepEqual({ ...BREATH_AREAS[BreathShape.LINE] }, { lengthFeet: 30, widthFeet: 5 });
  const line = lineArea({ x: 0.5, y: 0.5, z: 0.5 }, { x: 1, y: 0, z: 0 }, 9.1, 1.5);
  assert.equal(line({ x: 8, y: 0, z: 0 }), true);
  assert.equal(line({ x: 8, y: 0, z: 3 }), false);
});
