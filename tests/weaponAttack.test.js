import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ability } from '../src/character/abilities.js';
import { CLASSES, CharacterClass, WeaponCategory } from '../src/character/classes.js';
import { AttackOutcome } from '../src/combat/rolls.js';
import { Hands, attackProfile, performAttack } from '../src/combat/weaponAttack.js';
import { DamageType, LONGBOW, LONGSWORD, QUARTERSTAFF, WeaponKind, weaponOfItem } from '../src/combat/weapons.js';
import { boxDistance, withinReach } from '../src/combat/reach.js';
import { blockBox } from '../src/physics/aabb.js';
import { Item } from '../src/inventory/items.js';

const STATS = Object.freeze({
  proficiencyBonus: 2,
  modifiers: { [Ability.STRENGTH]: 3, [Ability.DEXTERITY]: 1, [Ability.CONSTITUTION]: 0, [Ability.INTELLIGENCE]: 0, [Ability.WISDOM]: 0, [Ability.CHARISMA]: 0 },
});

function rolls(...values) {
  const queue = [...values];
  return () => queue.shift();
}

test('as armas seguem a tabela do SRD', () => {
  assert.deepEqual(QUARTERSTAFF.damage, { count: 1, sides: 6 });
  assert.deepEqual(QUARTERSTAFF.versatile, { count: 1, sides: 8 });
  assert.equal(QUARTERSTAFF.category, WeaponCategory.SIMPLE);
  assert.deepEqual(LONGSWORD.versatile, { count: 1, sides: 10 });
  assert.equal(LONGSWORD.damageType, DamageType.SLASHING);
  assert.equal(LONGBOW.kind, WeaponKind.RANGED);
  assert.deepEqual(LONGBOW.range, { normalFeet: 150, longFeet: 600 });
});

test('os cajados de classe atacam como Quarterstaff; blocos não são armas', () => {
  assert.equal(weaponOfItem(Item.ARCANE_STAFF), QUARTERSTAFF);
  assert.equal(weaponOfItem(Item.DRUIDIC_STAFF), QUARTERSTAFF);
  assert.equal(weaponOfItem(Item.LONGSWORD), LONGSWORD);
  assert.equal(weaponOfItem(Item.LONGBOW), LONGBOW);
  assert.equal(weaponOfItem(Item.STONE), null);
});

test('Mago e Druida treinam armas simples; Patrulheiro e Guerreiro, simples e marciais', () => {
  assert.deepEqual(CLASSES[CharacterClass.WIZARD].weaponTraining, [WeaponCategory.SIMPLE]);
  assert.deepEqual(CLASSES[CharacterClass.DRUID].weaponTraining, [WeaponCategory.SIMPLE]);
  assert.deepEqual(CLASSES[CharacterClass.RANGER].weaponTraining, [WeaponCategory.SIMPLE, WeaponCategory.MARTIAL]);
  assert.deepEqual(CLASSES[CharacterClass.FIGHTER].weaponTraining, [WeaponCategory.SIMPLE, WeaponCategory.MARTIAL]);
});

test('corpo a corpo usa Força; à distância usa Destreza; proficiência só com treino', () => {
  const martial = [WeaponCategory.SIMPLE, WeaponCategory.MARTIAL];
  assert.equal(attackProfile({ stats: STATS, training: martial, weapon: LONGSWORD, hands: Hands.ONE }).attackBonus, 5);
  assert.equal(attackProfile({ stats: STATS, training: martial, weapon: LONGBOW, hands: Hands.TWO }).attackBonus, 3);
  const untrained = attackProfile({ stats: STATS, training: [WeaponCategory.SIMPLE], weapon: LONGSWORD, hands: Hands.ONE });
  assert.equal(untrained.attackBonus, 3);
  assert.equal(untrained.damageModifier, 3);
});

test('arma versátil com as duas mãos usa o dado maior', () => {
  const training = [WeaponCategory.SIMPLE, WeaponCategory.MARTIAL];
  assert.deepEqual(attackProfile({ stats: STATS, training, weapon: LONGSWORD, hands: Hands.ONE }).damage, { count: 1, sides: 8 });
  assert.deepEqual(attackProfile({ stats: STATS, training, weapon: LONGSWORD, hands: Hands.TWO }).damage, { count: 1, sides: 10 });
  assert.deepEqual(attackProfile({ stats: STATS, training, weapon: LONGBOW, hands: Hands.TWO }).damage, { count: 1, sides: 8 });
});

test('performAttack rola o d20, compara com a CA e rola o dano', () => {
  const profile = attackProfile({ stats: STATS, training: [WeaponCategory.MARTIAL], weapon: LONGSWORD, hands: Hands.ONE });
  assert.deepEqual(performAttack(profile, 12, rolls(8, 6)), {
    d20: 8, mode: 'normal', total: 13, armorClass: 12, outcome: AttackOutcome.HIT, damage: 9, damageType: DamageType.SLASHING,
  });
  assert.equal(performAttack(profile, 12, rolls(5)).outcome, AttackOutcome.MISS);
  assert.equal(performAttack(profile, 12, rolls(5)).damage, 0);
  assert.equal(performAttack(profile, 12, rolls(20, 4, 4)).damage, 11);
});

test('o alcance de 5 pés é medido entre o corpo e o bloco', () => {
  const body = { minX: 0.2, minY: 0, minZ: 0.2, maxX: 0.8, maxY: 1.8, maxZ: 0.8 };
  assert.ok(Math.abs(boxDistance(body, blockBox(1, 0, 0)) - 0.2) < 1e-9);
  assert.equal(withinReach(body, blockBox(1, 0, 0), 5), true);
  assert.equal(withinReach(body, blockBox(2, 0, 0), 5), true);
  assert.equal(withinReach(body, blockBox(3, 0, 0), 5), false);
});

test('o Battleaxe segue o SRD: marcial, 1d8 cortante, versátil 1d10, Topple', () => {
  const axe = weaponOfItem(Item.BATTLEAXE);
  assert.equal(axe.category, WeaponCategory.MARTIAL);
  assert.equal(axe.kind, WeaponKind.MELEE);
  assert.deepEqual(axe.damage, { count: 1, sides: 8 });
  assert.deepEqual(axe.versatile, { count: 1, sides: 10 });
  assert.equal(axe.damageType, DamageType.SLASHING);
  assert.equal(axe.mastery, 'topple');
  assert.equal(axe.reachFeet, 5);
});
