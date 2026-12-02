import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterClass } from '../src/character/classes.js';
import { CombatReport } from '../src/combat/combatReport.js';
import { AttackOutcome } from '../src/combat/rolls.js';
import { ActionResult, CombatSession } from '../src/game/combatSession.js';
import { Item } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

const FIGHTER = Object.freeze({ ...RANGER, characterClass: CharacterClass.FIGHTER, subclass: 'champion' });
const WIZARD = Object.freeze({ ...RANGER, characterClass: CharacterClass.WIZARD, subclass: 'evoker' });
const DUMMY = Object.freeze({ position: { x: 1, y: 0, z: 0 } });
const NEAR = Object.freeze({ minX: -0.3, minY: 0, minZ: 0.2, maxX: 0.3, maxY: 1.8, maxZ: 0.8 });
const FAR = Object.freeze({ minX: -5.3, minY: 0, minZ: 0.2, maxX: -4.7, maxY: 1.8, maxZ: 0.8 });

function setup({ character = FIGHTER, held = Item.LONGSWORD, rolls = [] } = {}) {
  const queue = [...rolls];
  const sides = [];
  const reports = [];
  const world = { getBlock: (x, y, z) => (x === 1 && y === 0 && z === 0 ? BlockType.TRAINING_DUMMY : BlockType.STONE) };
  const inventory = { held, heldItem() { return this.held; }, droppedItems: { drop() {} }, count: () => 0, spend() {} };
  const combat = new CombatSession({ world, inventory, roll: (side) => { sides.push(side); return queue.shift(); }, onReport: (report) => reports.push(report) });
  combat.arm(character);
  return { combat, inventory, reports, sides };
}

test('com a espada na mão, o clique no boneco ataca: FOR 12 (+1) + proficiência 2 contra CA 12', () => {
  const { combat, reports, sides } = setup({ rolls: [10, 5] });
  assert.equal(combat.strike(DUMMY, NEAR), ActionResult.HANDLED);
  const [report] = reports;
  assert.equal(report.kind, CombatReport.ATTACK);
  assert.deepEqual({ ...report.result }, { d20: 10, mode: 'normal', total: 13, armorClass: 12, outcome: AttackOutcome.HIT, damage: 6, damageType: 'slashing' });
  assert.equal(report.target.hitPoints, 14);
  assert.deepEqual(sides, [20, 8], 'o escudo deixa a Longsword em uma mão (1d8)');
});

test('o cajado do mago é um Quarterstaff versátil usado com as duas mãos (1d8)', () => {
  const { combat, sides } = setup({ character: WIZARD, held: Item.ARCANE_STAFF, rolls: [15, 3] });
  combat.strike(DUMMY, NEAR);
  assert.deepEqual(sides, [20, 8]);
});

test('sem arma na mão ou fora de um boneco, o clique continua quebrando blocos', () => {
  assert.equal(setup({ held: Item.CAMPFIRE }).combat.strike(DUMMY, NEAR), ActionResult.NONE);
  assert.equal(setup({ held: null }).combat.strike(DUMMY, NEAR), ActionResult.NONE);
  assert.equal(setup().combat.strike({ position: { x: 5, y: 0, z: 0 } }, NEAR), ActionResult.NONE);
});

test('longe demais ou com arco, o ataque corpo a corpo só avisa', () => {
  const far = setup();
  assert.equal(far.combat.strike(DUMMY, FAR), ActionResult.HANDLED);
  assert.equal(far.reports[0].kind, CombatReport.OUT_OF_REACH);
  const bow = setup({ character: RANGER, held: Item.LONGBOW });
  bow.combat.strike(DUMMY, NEAR);
  assert.equal(bow.reports[0].kind, CombatReport.RANGED_WEAPON);
  assert.deepEqual(bow.sides, []);
});

test('uma ação a cada 1,5 s: o segundo clique logo em seguida não rola nada', () => {
  const { combat, reports } = setup({ rolls: [10, 5, 10, 5] });
  combat.strike(DUMMY, NEAR);
  combat.strike(DUMMY, NEAR);
  assert.equal(reports.length, 1);
  combat.update(1.5);
  combat.strike(DUMMY, NEAR);
  assert.equal(reports.length, 2);
});

test('o dano de um boneco quebrado é esquecido; o de um boneco de pé, não', () => {
  const { combat } = setup();
  combat.targets.dummies.hit(DUMMY.position, 5);
  combat.release(DUMMY.position);
  assert.equal(combat.targets.dummies.status(DUMMY.position).hitPoints, 15);
  combat.targets.dummies.hit({ x: 5, y: 0, z: 0 }, 5);
  combat.release({ x: 5, y: 0, z: 0 });
  assert.equal(combat.targets.dummies.status({ x: 5, y: 0, z: 0 }).hitPoints, 20);
});

test('o boneco derrubado não apanha mais até se recuperar', () => {
  const { combat, reports } = setup({ rolls: [20, 8, 8] });
  combat.targets.dummies.hit(DUMMY.position, 15);
  combat.strike(DUMMY, NEAR);
  assert.equal(reports[0].target.hitPoints, 0);
  combat.update(1.5);
  combat.strike(DUMMY, NEAR);
  assert.equal(reports[1].kind, CombatReport.DUMMY_DOWN);
  combat.update(60);
  assert.equal(combat.targets.dummies.status(DUMMY.position).hitPoints, 20);
});
