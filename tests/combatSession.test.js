import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterClass } from '../src/character/classes.js';
import { CombatReport } from '../src/combat/combatReport.js';
import { AttackOutcome } from '../src/combat/rolls.js';
import { ActionResult, CombatSession } from '../src/game/combatSession.js';
import { SwingStyle } from '../src/animation/actionSwing.js';
import { Item } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

const FIGHTER = Object.freeze({ ...RANGER, characterClass: CharacterClass.FIGHTER, subclass: 'champion' });
const WIZARD = Object.freeze({ ...RANGER, characterClass: CharacterClass.WIZARD, subclass: 'evoker', cantrips: ['fire-bolt', 'ray-of-frost', 'shocking-grasp'] });
const DUMMY = Object.freeze({ position: { x: 1, y: 0, z: 0 } });
const NEAR = Object.freeze({ minX: -0.3, minY: 0, minZ: 0.2, maxX: 0.3, maxY: 1.8, maxZ: 0.8 });
const FAR = Object.freeze({ minX: -5.3, minY: 0, minZ: 0.2, maxX: -4.7, maxY: 1.8, maxZ: 0.8 });

function viewerAt(body) {
  return { bounds: () => body, eyePosition: () => ({ x: 0, y: 1.6, z: 0.5 }), lookDirection: () => ({ x: 1, y: 0, z: 0 }) };
}

function swing(combat, target = DUMMY, body = NEAR) {
  return combat.useHeld(viewerAt(body), target);
}

function setup({ character = FIGHTER, held = Item.LONGSWORD, rolls = [] } = {}) {
  const queue = [...rolls];
  const sides = [];
  const reports = [];
  const world = { getBlock: (x, y, z) => (x === 1 && y === 0 && z === 0 ? BlockType.TRAINING_DUMMY : BlockType.STONE) };
  const inventory = { held, heldItem() { return this.held; }, droppedItems: { drop() {} }, count: () => 0, spend() {} };
  const swings = [];
  const combat = new CombatSession({ world, inventory, roll: (side) => { sides.push(side); return queue.shift(); }, onReport: (report) => reports.push(report), onSwing: (style) => swings.push(style) });
  combat.arm(character);
  return { combat, inventory, reports, sides, swings };
}

test('com a espada na mão, o clique no boneco ataca: FOR 12 (+1) + proficiência 2 contra CA 12', () => {
  const { combat, reports, sides } = setup({ rolls: [10, 5] });
  assert.equal(swing(combat, DUMMY, NEAR), ActionResult.HANDLED);
  const [report] = reports;
  assert.equal(report.kind, CombatReport.ATTACK);
  assert.deepEqual({ ...report.result }, { d20: 10, mode: 'normal', total: 13, armorClass: 12, outcome: AttackOutcome.HIT, damage: 6, damageType: 'slashing' });
  assert.equal(report.target.hitPoints, 14);
  assert.deepEqual(sides, [20, 8], 'o escudo deixa a Longsword em uma mão (1d8)');
});

test('o cajado no clique direito lança a magia ativa em vez de bater', () => {
  const { combat, reports } = setup({ character: WIZARD, held: Item.ARCANE_STAFF, rolls: [15, 3] });
  assert.equal(swing(combat), ActionResult.HANDLED);
  assert.equal(combat.projectiles.list.length, 1);
  assert.deepEqual(reports, []);
});

test('sem arma na mão o clique direito não é do combate; fora de um boneco, a espada só balança', () => {
  assert.equal(swing(setup({ held: Item.CAMPFIRE }).combat), ActionResult.NONE);
  assert.equal(swing(setup({ held: null }).combat), ActionResult.NONE);
  const air = setup();
  assert.equal(swing(air.combat, { position: { x: 5, y: 0, z: 0 } }), ActionResult.HANDLED);
  assert.equal(swing(air.combat, null), ActionResult.HANDLED);
  assert.deepEqual(air.reports, []);
});

test('longe demais, o ataque corpo a corpo só avisa', () => {
  const far = setup();
  assert.equal(swing(far.combat, DUMMY, FAR), ActionResult.HANDLED);
  assert.equal(far.reports[0].kind, CombatReport.OUT_OF_REACH);
  assert.deepEqual(far.sides, []);
});

test('uma ação a cada 1,5 s: o segundo clique logo em seguida não rola nada', () => {
  const { combat, reports } = setup({ rolls: [10, 5, 10, 5] });
  swing(combat, DUMMY, NEAR);
  swing(combat, DUMMY, NEAR);
  assert.equal(reports.length, 1);
  combat.update(1.5);
  swing(combat, DUMMY, NEAR);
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
  swing(combat, DUMMY, NEAR);
  assert.equal(reports[0].target.hitPoints, 0);
  combat.update(1.5);
  swing(combat, DUMMY, NEAR);
  assert.equal(reports[1].kind, CombatReport.DUMMY_DOWN);
  combat.update(60);
  assert.equal(combat.targets.dummies.status(DUMMY.position).hitPoints, 20);
});

test('golpear anima o corte: no boneco, no ar quando a ação está pronta, e nunca fora do alcance', () => {
  const { combat, swings } = setup({ rolls: [10, 5] });
  swing(combat);
  assert.deepEqual(swings, [SwingStyle.SLASH]);
  swing(combat, null);
  assert.equal(swings.length, 1, 'durante a recarga o braço não repete o golpe');
  combat.update(1.5);
  swing(combat, null);
  assert.deepEqual(swings, [SwingStyle.SLASH, SwingStyle.SLASH]);
  const far = setup();
  swing(far.combat, DUMMY, FAR);
  assert.deepEqual(far.swings, []);
});

test('o cajado anima a conjuração', () => {
  const { combat, swings } = setup({ character: WIZARD, held: Item.ARCANE_STAFF });
  swing(combat);
  assert.deepEqual(swings, [SwingStyle.CAST]);
});
