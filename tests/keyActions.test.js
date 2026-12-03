import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKeyActions } from '../src/game/keyActions.js';
import { KeyBinding } from '../src/input/keyBindings.js';
import { RestKind } from '../src/survival/rest.js';

test('cada tecla de ação chama o painel ou a sessão certa', () => {
  const calls = [];
  const actions = createKeyActions({
    statsPanel: { toggle: () => calls.push('stats') },
    debugOverlay: { toggle: () => calls.push('debug') },
    characterSession: {
      toggleSheet: () => calls.push('sheet'),
      triggerRush: () => calls.push('rush'),
      startRest: (kind) => calls.push(`rest:${kind}`),
      canAct: () => true,
    },
    inventory: { pickUpAimed: () => calls.push('pick') },
    cameraRig: { cycle: () => calls.push('camera') },
    combat: { breathe: () => false, nextSpell: () => calls.push('spell') },
    keyboard: { isPressed: () => false },
    viewer: {},
    openInventory: () => calls.push('inventory'),
  });
  for (const key of [KeyBinding.STATS_PANEL, KeyBinding.DEBUG, KeyBinding.CHARACTER_SHEET, KeyBinding.SPECIES_ABILITY, KeyBinding.SHORT_REST, KeyBinding.LONG_REST, KeyBinding.INVENTORY, KeyBinding.PICK_UP, KeyBinding.CAMERA]) {
    actions[key]();
  }
  assert.deepEqual(calls, ['stats', 'debug', 'sheet', 'rush', `rest:${RestKind.SHORT}`, `rest:${RestKind.LONG}`, 'inventory', 'pick', 'camera']);
  assert.ok(Object.isFrozen(actions));
});

test('R usa o sopro do Dragonborn (Shift+R em linha) e, sem sopro, a Adrenaline Rush', () => {
  const shapes = [];
  let shift = false;
  const game = {
    characterSession: { canAct: () => true, triggerRush: () => shapes.push('rush') },
    combat: { breathe: (viewer, shape) => { shapes.push(shape); return true; } },
    keyboard: { isPressed: (code) => shift && code === 'ShiftLeft' },
    viewer: {},
  };
  const actions = createKeyActions(game);
  actions[KeyBinding.SPECIES_ABILITY]();
  shift = true;
  actions[KeyBinding.SPECIES_ABILITY]();
  game.combat.breathe = () => false;
  actions[KeyBinding.SPECIES_ABILITY]();
  assert.deepEqual(shapes, ['cone', 'line', 'rush']);
});

test('E abre a conversa com o morador mirado; sem morador, abre o baú mirado; sem nenhum dos dois, nada acontece', () => {
  const opened = [];
  let aimed = 'agent';
  let block = 'chest';
  const actions = createKeyActions({
    characterSession: { canAct: () => true },
    residents: { lookedAtNow: () => aimed },
    town: { conversationWith: (agent) => (agent === null ? null : `talk:${agent}`) },
    chests: { screenFor: (target) => (target === null ? null : `open:${target}`) },
    animals: { tendLookedAt: () => false },
    sleep: { tryBed: () => false },
    targeting: { get current() { return block; } },
    openScreen: (screen) => opened.push(screen),
  });
  actions[KeyBinding.TALK]();
  aimed = null;
  actions[KeyBinding.TALK]();
  block = null;
  actions[KeyBinding.TALK]();
  assert.deepEqual(opened, ['talk:agent', 'open:chest']);
});

test('E recolhe do animal mirado antes de olhar para o baú atrás dele', () => {
  const opened = [];
  let tended = 0;
  const actions = createKeyActions({
    characterSession: { canAct: () => true },
    residents: { lookedAtNow: () => null },
    town: { conversationWith: () => null },
    animals: { tendLookedAt: () => { tended += 1; return true; } },
    chests: { screenFor: () => 'chest' },
    targeting: { current: 'block' },
    openScreen: (screen) => opened.push(screen),
  });
  actions[KeyBinding.TALK]();
  assert.equal(tended, 1);
  assert.deepEqual(opened, []);
});

test('E numa cama tenta dormir quando não há morador, animal nem baú na mira', () => {
  const beds = [];
  const actions = createKeyActions({
    characterSession: { canAct: () => true },
    residents: { lookedAtNow: () => null },
    town: { conversationWith: () => null },
    chests: { screenFor: () => null },
    animals: { tendLookedAt: () => false },
    sleep: { tryBed: (target) => beds.push(target) },
    targeting: { current: 'bed' },
    openScreen: () => {},
  });
  actions[KeyBinding.TALK]();
  assert.deepEqual(beds, ['bed']);
});
