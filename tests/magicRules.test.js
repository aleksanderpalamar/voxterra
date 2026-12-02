import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ability } from '../src/character/abilities.js';
import { CharacterClass } from '../src/character/classes.js';
import { coneArea, cubeArea, sphereArea } from '../src/combat/areas.js';
import { RollMode, combineModes, rollDice } from '../src/combat/rolls.js';
import { concentrationDC, rollSave, saveDamage } from '../src/combat/savingThrow.js';
import { Concentration } from '../src/magic/concentration.js';
import { castableSpells, cantripsProblem, defaultCantrips, spellStats, spellcastingOf } from '../src/magic/spellcasting.js';
import { SpellSlots } from '../src/magic/spellSlots.js';
import { CastingTime, Resolution, SPELLS, Spell } from '../src/magic/spells.js';

const STATS = Object.freeze({ proficiencyBonus: 2, modifiers: { [Ability.INTELLIGENCE]: 3, [Ability.WISDOM]: 2 } });

test('as magias seguem o SRD: dano, alcance, teste e tempo de conjuração', () => {
  assert.deepEqual([SPELLS[Spell.FIRE_BOLT].damage.sides, SPELLS[Spell.FIRE_BOLT].rangeFeet], [10, 120]);
  assert.equal(SPELLS[Spell.POISON_SPRAY].resolution, Resolution.RANGED_ATTACK);
  assert.equal(SPELLS[Spell.ACID_SPLASH].save, Ability.DEXTERITY);
  assert.deepEqual({ ...SPELLS[Spell.MAGIC_MISSILE].damage }, { count: 1, sides: 4, bonus: 1 });
  assert.equal(SPELLS[Spell.MAGIC_MISSILE].darts, 3);
  assert.equal(SPELLS[Spell.THUNDERWAVE].save, Ability.CONSTITUTION);
  assert.deepEqual({ ...SPELLS[Spell.BURNING_HANDS].damage }, { count: 3, sides: 6, bonus: 0 });
  assert.equal(SPELLS[Spell.HUNTERS_MARK].castingTime, CastingTime.BONUS_ACTION);
  assert.equal(SPELLS[Spell.HUNTERS_MARK].concentration, true);
  assert.equal(SPELLS[Spell.CURE_WOUNDS].level, 1);
  assert.equal(SPELLS[Spell.FIRE_BOLT].level, 0);
});

test('cada classe conjura com o seu atributo, conhece truques e prepara magias do SRD', () => {
  assert.equal(spellcastingOf(CharacterClass.WIZARD).ability, Ability.INTELLIGENCE);
  assert.equal(spellcastingOf(CharacterClass.WIZARD).cantripsKnown, 3);
  assert.equal(spellcastingOf(CharacterClass.DRUID).cantripsKnown, 2);
  assert.equal(spellcastingOf(CharacterClass.RANGER).cantripsKnown, 0);
  assert.equal(spellcastingOf(CharacterClass.FIGHTER), null);
  assert.deepEqual(defaultCantrips(CharacterClass.DRUID), [Spell.PRODUCE_FLAME, Spell.STARRY_WISP]);
  assert.deepEqual(defaultCantrips(CharacterClass.FIGHTER), []);
});

test('a escolha de truques respeita a lista e a quantidade da classe', () => {
  assert.equal(cantripsProblem(CharacterClass.WIZARD, [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.ACID_SPLASH]), null);
  assert.match(cantripsProblem(CharacterClass.WIZARD, [Spell.FIRE_BOLT]), /3 truques/);
  assert.match(cantripsProblem(CharacterClass.WIZARD, [Spell.FIRE_BOLT, Spell.FIRE_BOLT, Spell.ACID_SPLASH]), /diferentes/);
  assert.match(cantripsProblem(CharacterClass.DRUID, [Spell.FIRE_BOLT, Spell.STARRY_WISP]), /lista/);
  assert.equal(cantripsProblem(CharacterClass.FIGHTER, []), null);
  assert.equal(cantripsProblem(CharacterClass.RANGER, []), null);
});

test('as magias disponíveis somam truques, sempre preparadas e preparadas', () => {
  assert.deepEqual(castableSpells({ characterClass: CharacterClass.RANGER, cantrips: [] }), [Spell.HUNTERS_MARK, Spell.CURE_WOUNDS, Spell.ENSNARING_STRIKE]);
  assert.deepEqual(castableSpells({ characterClass: CharacterClass.FIGHTER, cantrips: [] }), []);
  assert.equal(castableSpells({ characterClass: CharacterClass.WIZARD, cantrips: defaultCantrips(CharacterClass.WIZARD) }).length, 6);
});

test('ataque mágico = mod + proficiência; CD = 8 + mod + proficiência', () => {
  assert.deepEqual({ ...spellStats(STATS, CharacterClass.WIZARD) }, { ability: Ability.INTELLIGENCE, modifier: 3, attackBonus: 5, saveDC: 13, luck: undefined });
  assert.equal(spellStats(STATS, CharacterClass.DRUID).saveDC, 12);
  assert.equal(spellStats(STATS, CharacterClass.FIGHTER), null);
});

test('espaços de magia gastam, recuperam e voltam todos', () => {
  const slots = new SpellSlots(2);
  assert.equal(slots.spend(), true);
  assert.equal(slots.spend(), true);
  assert.equal(slots.spend(), false);
  assert.equal(slots.recover(1), 1);
  assert.equal(slots.recover(5), 1);
  slots.spend();
  slots.restoreAll();
  assert.equal(slots.available, 2);
});

test('teste de resistência, meio dano, CD de concentração e soma de dados', () => {
  const rolls = [12];
  assert.deepEqual({ ...rollSave(() => rolls.shift(), 1, 13) }, { d20: 12, total: 13, dc: 13, success: true });
  assert.equal(saveDamage(9, false, true), 9);
  assert.equal(saveDamage(9, true, true), 4);
  assert.equal(saveDamage(9, true, false), 0);
  assert.equal(concentrationDC(7), 10);
  assert.equal(concentrationDC(30), 15);
  const dice = [3, 4, 5, 6];
  assert.equal(rollDice(() => dice.shift(), { count: 2, sides: 8, bonus: 1 }, 2), 19);
  assert.equal(combineModes(RollMode.ADVANTAGE, RollMode.DISADVANTAGE), RollMode.NORMAL);
  assert.equal(combineModes(RollMode.NORMAL, RollMode.ADVANTAGE), RollMode.ADVANTAGE);
});

test('esfera, cubo e cone pegam os blocos certos', () => {
  const sphere = sphereArea({ x: 0.5, y: 0.5, z: 0.5 }, 1.52);
  assert.equal(sphere({ x: 1, y: 0, z: 0 }), true);
  assert.equal(sphere({ x: 3, y: 0, z: 0 }), false);
  const cube = cubeArea({ x: 0.5, y: 1, z: 0.5 }, { x: 0, y: 0, z: -1 }, 4.57);
  assert.equal(cube({ x: 0, y: 0, z: -3 }), true);
  assert.equal(cube({ x: 0, y: 0, z: 3 }), false);
  assert.equal(cube({ x: 0, y: 0, z: -7 }), false);
  const cone = coneArea({ x: 0.5, y: 1.5, z: 0.5 }, { x: 1, y: 0, z: 0 }, 4.57);
  assert.equal(cone({ x: 3, y: 1, z: 0 }), true);
  assert.equal(cone({ x: 3, y: 1, z: 3 }), false);
  assert.equal(cone({ x: -2, y: 1, z: 0 }), false);
});

test('a concentração guarda uma magia e um alvo até acabar o tempo', () => {
  const concentration = new Concentration();
  concentration.begin(SPELLS[Spell.HUNTERS_MARK], { x: 1, y: 2, z: 3 });
  assert.equal(concentration.holds(Spell.HUNTERS_MARK, { x: 1, y: 2, z: 3 }), true);
  assert.equal(concentration.holds(Spell.HUNTERS_MARK, { x: 0, y: 2, z: 3 }), false);
  concentration.update(3600);
  assert.equal(concentration.active, false);
});
