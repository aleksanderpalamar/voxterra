import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterClass } from '../src/character/classes.js';
import { CombatReport } from '../src/combat/combatReport.js';
import { AttackOutcome, RollMode } from '../src/combat/rolls.js';
import { ARROW_FLIGHT } from '../src/game/archery.js';
import { ActionResult, CombatSession } from '../src/game/combatSession.js';
import { Item } from '../src/inventory/items.js';
import { BlockType } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

function setup({ arrows = 20, rolls = [], dummyX = 10, wall = false, held = Item.LONGBOW, character = RANGER } = {}) {
  const queue = [...rolls];
  const sides = [];
  const reports = [];
  const drops = [];
  const isDummy = (x, y, z) => x === dummyX && (wall || (y === 0 && z === 0));
  const world = { getBlock: (x, y, z) => (isDummy(x, y, z) ? BlockType.TRAINING_DUMMY : y < 0 ? BlockType.STONE : BlockType.AIR) };
  const inventory = {
    held,
    arrows,
    heldItem() { return this.held; },
    count(item) { return item === Item.ARROWS ? this.arrows : 0; },
    spend(item) { if (item === Item.ARROWS) this.arrows -= 1; },
    droppedItems: { drop: (item, count, position) => drops.push({ item, count, position }) },
  };
  const swings = [];
  const combat = new CombatSession({ world, inventory, roll: (side) => { sides.push(side); return queue.shift(); }, onReport: (report) => reports.push(report), onSwing: (style) => swings.push(style) });
  combat.arm(character);
  return { combat, inventory, reports, drops, sides, swings };
}

const VIEWER = Object.freeze({ eyePosition: () => ({ x: 0.5, y: 0.5, z: 0.5 }), lookDirection: () => ({ x: 1, y: 0, z: 0 }), bounds: () => ({ minX: 0.2, minY: 0, minZ: 0.2, maxX: 0.8, maxY: 1.8, maxZ: 0.8 }) });

function fly(combat, seconds) {
  for (let t = 0; t < seconds; t += 0.02) combat.update(0.02);
}

test('o arco gasta uma flecha e o acerto usa DES 17 (+3) + proficiência 2 contra a CA do boneco', () => {
  const { combat, inventory, reports, drops, swings } = setup({ rolls: [8, 6, 1] });
  assert.equal(combat.useHeld(VIEWER, null), ActionResult.HANDLED);
  assert.deepEqual(swings, ['draw']);
  assert.equal(inventory.arrows, 19);
  assert.equal(combat.projectiles.list.length, 1);
  fly(combat, 1);
  assert.equal(reports.length, 1);
  const { result, target } = reports[0];
  assert.equal(reports[0].kind, CombatReport.ATTACK);
  assert.deepEqual({ d20: result.d20, total: result.total, outcome: result.outcome, damage: result.damage, mode: result.mode }, { d20: 8, total: 13, outcome: AttackOutcome.HIT, damage: 9, mode: RollMode.NORMAL });
  assert.equal(target.hitPoints, 11);
  assert.equal(drops.length, 1, 'no d2 = 1 a flecha pode ser recolhida');
  assert.equal(drops[0].item, Item.ARROWS);
  assert.ok(drops[0].position.x < 10, 'a flecha cai do lado de quem atirou');
});

test('metade das flechas se perde: no d2 = 2 a flecha some', () => {
  const { combat, drops } = setup({ rolls: [8, 6, 2] });
  combat.useHeld(VIEWER, null);
  fly(combat, 1);
  assert.equal(drops.length, 0);
});

test('além do alcance normal de 150 pés (~46 blocos), o ataque tem desvantagem', () => {
  const { combat, reports, sides } = setup({ dummyX: 60, wall: true, rolls: [15, 9, 6, 1] });
  combat.useHeld({ ...VIEWER, eyePosition: () => ({ x: 0.5, y: 40, z: 0.5 }) }, null);
  fly(combat, 3);
  assert.equal(reports.length, 1);
  assert.equal(reports[0].result.mode, RollMode.DISADVANTAGE);
  assert.equal(reports[0].result.d20, 9);
  assert.deepEqual(sides.slice(0, 2), [20, 20]);
});

test('sem flechas avisa; uma flecha por 1,5 s; a espada no clique direito não atira', () => {
  const empty = setup({ arrows: 0 });
  assert.equal(empty.combat.useHeld(VIEWER, null), ActionResult.HANDLED);
  assert.equal(empty.reports[0].kind, CombatReport.NO_AMMO);
  const quick = setup();
  quick.combat.useHeld(VIEWER, null);
  quick.combat.useHeld(VIEWER, null);
  assert.equal(quick.inventory.arrows, 19);
  const sword = setup({ held: Item.LONGSWORD, character: { ...RANGER, characterClass: CharacterClass.FIGHTER, subclass: 'champion' } });
  sword.combat.useHeld(VIEWER, null);
  assert.equal(sword.combat.projectiles.list.length, 0);
});

test('a flecha voa com a velocidade e a gravidade definidas', () => {
  assert.deepEqual({ ...ARROW_FLIGHT }, { speed: 40, gravity: 8 });
});
