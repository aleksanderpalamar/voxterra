import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterClass } from '../src/character/classes.js';
import { CombatReport } from '../src/combat/combatReport.js';
import { AttackOutcome, RollMode } from '../src/combat/rolls.js';
import { CombatSession } from '../src/game/combatSession.js';
import { PayloadKind } from '../src/game/archery.js';
import { Item } from '../src/inventory/items.js';
import { Spell } from '../src/magic/spells.js';
import { RestKind } from '../src/survival/rest.js';
import { BlockType } from '../src/world/blockTypes.js';
import { RANGER } from './characterFixtures.js';

const SCORES = Object.freeze({ strength: 12, dexterity: 14, constitution: 14, intelligence: 16, wisdom: 16, charisma: 8 });
const WIZARD = Object.freeze({ ...RANGER, characterClass: CharacterClass.WIZARD, subclass: 'evoker', abilityScores: SCORES, cantrips: [Spell.FIRE_BOLT, Spell.RAY_OF_FROST, Spell.SHOCKING_GRASP] });
const DRUID = Object.freeze({ ...RANGER, characterClass: CharacterClass.DRUID, subclass: 'circle-of-the-land', abilityScores: SCORES, cantrips: [Spell.PRODUCE_FLAME, Spell.STARRY_WISP] });
const HUNTER = Object.freeze({ ...RANGER, abilityScores: SCORES });

function setup(character, { dummies = [{ x: 3, y: 0, z: 0 }], d20s = [], held = null, hurt = true } = {}) {
  const keys = new Set(dummies.map(({ x, y, z }) => `${x},${y},${z}`));
  const world = { getBlock: (x, y, z) => (keys.has(`${x},${y},${z}`) ? BlockType.TRAINING_DUMMY : y < 0 ? BlockType.STONE : BlockType.AIR) };
  const queue = [...d20s];
  const roll = (sides) => (sides === 20 ? queue.shift() ?? 10 : Math.ceil(sides / 2));
  const reports = [];
  const visuals = [];
  const statuses = [];
  const healed = [];
  const inventory = { held, heldItem() { return this.held; }, count: () => 0, spend() {}, droppedItems: { drop() {} } };
  const combat = new CombatSession({
    world, inventory, roll,
    heal: (amount) => { healed.push(amount); return amount; },
    isHurt: () => hurt,
    onReport: (report) => reports.push(report),
    onSpellStatus: (status) => statuses.push(status),
    onVisual: (event) => visuals.push(event),
  });
  combat.arm(character);
  return { combat, reports, statuses, healed, inventory, visuals };
}

const VIEWER = Object.freeze({
  position: { x: 0.5, y: 0, z: 0.5 },
  eyePosition: () => ({ x: 0.5, y: 0.5, z: 0.5 }),
  lookDirection: () => ({ x: 1, y: 0, z: 0 }),
  bounds: () => ({ minX: 0.2, minY: 0, minZ: 0.2, maxX: 0.8, maxY: 1.8, maxZ: 0.8 }),
});

function selectSpell(combat, id) {
  while (combat.casting.active?.id !== id) combat.nextSpell();
}

function settle(combat, seconds = 1) {
  for (let t = 0; t < seconds; t += 0.02) combat.update(0.02);
}

test('o Mago lança Fire Bolt: projétil, ataque mágico INT 16 (+3) + 2 contra CA 12, 1d10 fogo', () => {
  const { combat, reports } = setup(WIZARD, { d20s: [9] });
  assert.equal(combat.casting.active.id, Spell.FIRE_BOLT);
  combat.cast(VIEWER);
  assert.equal(combat.projectiles.list.length, 1);
  settle(combat);
  const [report] = reports;
  assert.equal(report.kind, CombatReport.ATTACK);
  assert.equal(report.spell.id, Spell.FIRE_BOLT);
  assert.deepEqual([report.result.total, report.result.outcome, report.result.damage, report.result.damageType], [14, AttackOutcome.HIT, 5, 'fire']);
});

test('truques não gastam espaço; Magic Missile gasta, acerta sempre e acaba os espaços', () => {
  const { combat, reports } = setup(WIZARD);
  selectSpell(combat, Spell.MAGIC_MISSILE);
  combat.cast(VIEWER);
  assert.equal(reports[0].kind, CombatReport.DARTS);
  assert.deepEqual(reports[0].darts, [3, 3, 3]);
  assert.equal(reports[0].target.hitPoints, 11);
  combat.update(1.5);
  combat.cast(VIEWER);
  combat.update(1.5);
  combat.cast(VIEWER);
  assert.equal(reports.at(-1).kind, CombatReport.NO_SLOT);
  assert.equal(combat.casting.resources.slots.available, 0);
});

test('descanso curto: Arcane Recovery devolve 1 espaço uma vez; descanso longo devolve tudo', () => {
  const { combat, reports } = setup(WIZARD);
  combat.casting.resources.slots.spend();
  combat.casting.resources.slots.spend();
  combat.rested(RestKind.SHORT);
  assert.equal(combat.casting.resources.slots.available, 1);
  assert.equal(reports.at(-1).kind, CombatReport.ARCANE_RECOVERY);
  combat.casting.resources.slots.spend();
  combat.rested(RestKind.SHORT);
  assert.equal(combat.casting.resources.slots.available, 0);
  combat.rested(RestKind.LONG);
  assert.equal(combat.casting.resources.slots.available, 2);
});

test('Thunderwave pega o boneco no cubo à frente; quem resiste leva metade', () => {
  const { combat, reports, visuals } = setup(WIZARD, { dummies: [{ x: 2, y: 0, z: 0 }, { x: -3, y: 0, z: 0 }], d20s: [15] });
  selectSpell(combat, Spell.THUNDERWAVE);
  combat.cast(VIEWER);
  const [report] = reports;
  assert.equal(report.kind, CombatReport.AREA);
  assert.equal(report.hits.length, 1, 'o boneco atrás não está no cubo');
  assert.equal(report.hits[0].save.success, true);
  assert.equal(report.hits[0].amount, 4);
  assert.deepEqual(visuals.map(({ kind }) => kind), ['wave']);
});

test('Burning Hands acerta no cone; Acid Splash explode no impacto', () => {
  const burn = setup(WIZARD, { d20s: [3] });
  selectSpell(burn.combat, Spell.BURNING_HANDS);
  burn.combat.cast(VIEWER);
  assert.equal(burn.reports[0].hits[0].amount, 9);
  const acid = setup({ ...WIZARD, cantrips: [Spell.ACID_SPLASH, Spell.FIRE_BOLT, Spell.RAY_OF_FROST] }, { d20s: [2] });
  acid.combat.cast(VIEWER);
  settle(acid.combat);
  assert.equal(acid.reports[0].kind, CombatReport.AREA);
  assert.equal(acid.reports[0].hits[0].amount, 3);
});

test('Shocking Grasp exige o boneco a 5 pés; Magic Missile sem alvo não gasta espaço', () => {
  const far = setup(WIZARD, { dummies: [{ x: 4, y: 0, z: 0 }] });
  selectSpell(far.combat, Spell.SHOCKING_GRASP);
  far.combat.cast(VIEWER);
  assert.equal(far.reports[0].kind, CombatReport.OUT_OF_REACH);
  const empty = setup(WIZARD, { dummies: [] });
  selectSpell(empty.combat, Spell.MAGIC_MISSILE);
  empty.combat.cast(VIEWER);
  assert.equal(empty.reports[0].kind, CombatReport.NO_TARGET);
  assert.equal(empty.combat.casting.resources.slots.available, 2);
});

test('o Druida cura com Cure Wounds: 2d8 + SAB', () => {
  const { combat, healed, reports } = setup(DRUID);
  selectSpell(combat, Spell.CURE_WOUNDS);
  combat.cast(VIEWER);
  assert.deepEqual(healed, [11]);
  assert.equal(reports[0].kind, CombatReport.HEAL);
  const full = setup(DRUID, { hurt: false });
  selectSpell(full.combat, Spell.CURE_WOUNDS);
  full.combat.cast(VIEWER);
  assert.equal(full.reports[0].kind, CombatReport.FULL_HEALTH);
  assert.equal(full.combat.casting.resources.slots.available, 2);
});

test('Hunter’s Mark usa os 2 usos grátis e soma 1d6 de energia nos acertos com arma', () => {
  const { combat, reports } = setup(HUNTER, { held: Item.LONGSWORD, dummies: [{ x: 1, y: 0, z: 0 }], d20s: [15] });
  assert.equal(combat.casting.active, null, 'o Patrulheiro começa com a flecha selecionada');
  selectSpell(combat, Spell.HUNTERS_MARK);
  combat.cast(VIEWER);
  assert.equal(combat.casting.active, null, 'depois de lançar, volta para a flecha');
  assert.equal(reports[0].kind, CombatReport.MARKED);
  assert.equal(combat.casting.resources.freeMarks, 1);
  assert.equal(combat.casting.resources.slots.available, 2);
  combat.useHeld(VIEWER, { position: { x: 1, y: 0, z: 0 } });
  const attack = reports.at(-1);
  assert.deepEqual(attack.extras.map(({ label, damage }) => [label, damage]), [['Hunter’s Mark', 3]]);
});

test('Ensnaring Strike fica pronto, prende no próximo acerto e dá vantagem; dano pode quebrar a concentração', () => {
  const { combat, reports, statuses } = setup(HUNTER, { held: Item.LONGSWORD, dummies: [{ x: 1, y: 0, z: 0 }], d20s: [15, 4, 12, 12, 2] });
  selectSpell(combat, Spell.ENSNARING_STRIKE);
  combat.cast(VIEWER);
  assert.equal(reports[0].kind, CombatReport.PRIMED);
  assert.equal(statuses.at(-1).primed.id, Spell.ENSNARING_STRIKE);
  assert.equal(combat.casting.resources.slots.available, 2);
  combat.useHeld(VIEWER, { position: { x: 1, y: 0, z: 0 } });
  assert.match(reports.at(-1).extras[0].note, /preso/);
  assert.equal(combat.casting.resources.slots.available, 1);
  combat.update(1.5);
  combat.useHeld(VIEWER, { position: { x: 1, y: 0, z: 0 } });
  assert.equal(reports.at(-1).result.mode, RollMode.ADVANTAGE);
  combat.casterDamaged(8);
  assert.equal(reports.at(-1).kind, CombatReport.CONCENTRATION_LOST);
  assert.equal(combat.casting.concentration.active, false);
});

test('o Patrulheiro com o arco: Q escolhe a magia e o clique direito a lança; depois volta a atirar', () => {
  const { combat, reports } = setup(HUNTER, { held: Item.LONGBOW });
  selectSpell(combat, Spell.HUNTERS_MARK);
  combat.useHeld(VIEWER, null);
  assert.equal(reports[0].kind, CombatReport.MARKED);
  assert.equal(combat.projectiles.list.length, 0);
  assert.equal(combat.casting.active, null);
});

test('o clique direito com cajado lança a magia ativa; o Guerreiro não tem magias', () => {
  const { combat } = setup(WIZARD, { held: Item.ARCANE_STAFF });
  combat.useHeld(VIEWER, null);
  assert.equal(combat.projectiles.list.length, 1);
  const fighter = setup({ ...RANGER, characterClass: CharacterClass.FIGHTER, subclass: 'champion' });
  assert.equal(fighter.combat.casting.active, null);
  assert.deepEqual(fighter.statuses, [null]);
});

test('voltar ao jogo com o mesmo personagem não devolve espaços nem encerra a concentração', () => {
  const { combat } = setup(HUNTER, { dummies: [{ x: 3, y: 0, z: 0 }] });
  selectSpell(combat, Spell.HUNTERS_MARK);
  combat.cast(VIEWER);
  combat.casting.resources.slots.spend();
  combat.arm(HUNTER);
  assert.equal(combat.casting.resources.slots.available, 1);
  assert.equal(combat.casting.resources.freeMarks, 1);
  assert.equal(combat.casting.concentration.active, true);
  combat.arm({ ...HUNTER, name: 'Outro' });
  assert.equal(combat.casting.resources.slots.available, 2, 'um personagem diferente começa do zero');
});

test('cada magia emite o seu efeito visual: impacto, raio, cura, marca, cone, esfera e vinhas', () => {
  const bolt = setup(WIZARD, { d20s: [12] });
  bolt.combat.cast(VIEWER);
  settle(bolt.combat);
  assert.deepEqual(bolt.visuals.map(({ kind, spell }) => [kind, spell]), [['impact', Spell.FIRE_BOLT]]);
  const touch = setup(WIZARD, { dummies: [{ x: 1, y: 0, z: 0 }], d20s: [12] });
  selectSpell(touch.combat, Spell.SHOCKING_GRASP);
  touch.combat.cast(VIEWER);
  assert.equal(touch.visuals[0].kind, 'lightning');
  assert.ok(Math.abs(touch.visuals[0].to.x - 1.05) < 1e-9, 'o raio termina na superfície mirada');
  assert.deepEqual(touch.visuals[0].from, VIEWER.eyePosition(), 'sem a ponta do cajado, sai do olho');
  const burn = setup(WIZARD);
  selectSpell(burn.combat, Spell.BURNING_HANDS);
  burn.combat.cast(VIEWER);
  assert.equal(burn.visuals[0].kind, 'cone');
  const acid = setup({ ...WIZARD, cantrips: [Spell.ACID_SPLASH, Spell.FIRE_BOLT, Spell.RAY_OF_FROST] });
  acid.combat.cast(VIEWER);
  settle(acid.combat);
  assert.deepEqual(acid.visuals.map(({ kind }) => kind), ['sphere']);
  const druid = setup(DRUID);
  selectSpell(druid.combat, Spell.CURE_WOUNDS);
  druid.combat.cast(VIEWER);
  assert.equal(druid.visuals[0].kind, 'heal');
  const hunter = setup(HUNTER, { held: Item.LONGSWORD, dummies: [{ x: 1, y: 0, z: 0 }], d20s: [15, 2] });
  selectSpell(hunter.combat, Spell.HUNTERS_MARK);
  hunter.combat.cast(VIEWER);
  assert.equal(hunter.visuals[0].kind, 'mark');
  selectSpell(hunter.combat, Spell.ENSNARING_STRIKE);
  hunter.combat.update(1.5);
  hunter.combat.cast(VIEWER);
  hunter.combat.useHeld(VIEWER, { position: { x: 1, y: 0, z: 0 } });
  assert.equal(hunter.visuals.at(-1).kind, 'ensnare');
});

test('se a ponta do cajado passa do alvo, o raio começa mais perto do olho', async () => {
  const { touchArc } = await import('../src/game/spellEffects.js');
  const isSolidAt = (x) => x === 1;
  const ctx = {
    viewer: { eyePosition: () => ({ x: 0.5, y: 0.5, z: 0.5 }), lookDirection: () => ({ x: 1, y: 0, z: 0 }), muzzle: () => ({ x: 1.9, y: 0.5, z: 0.5 }) },
    targets: { isSolidAt },
  };
  const { from, to } = touchArc(ctx);
  assert.ok(from.x < to.x, 'o início fica antes da superfície');
  assert.ok(from.x > 0.5, 'mas na direção do cajado');
});

test('quem não tem o arco como arma de classe atira com um arco comprado, sem lançar a magia', () => {
  const { combat, reports, inventory } = setup(WIZARD, { held: Item.LONGBOW });
  inventory.count = () => 20;
  combat.useHeld(VIEWER, null);
  assert.equal(combat.projectiles.list.length, 1);
  assert.equal(combat.projectiles.list[0].payload.kind, PayloadKind.ARROW);
  assert.equal(combat.casting.resources.slots.available, combat.casting.resources.slots.max);
  assert.ok(reports.every((report) => report.spell === undefined));
});
