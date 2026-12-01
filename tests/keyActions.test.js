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
    openInventory: () => calls.push('inventory'),
  });
  for (const key of [KeyBinding.STATS_PANEL, KeyBinding.DEBUG, KeyBinding.CHARACTER_SHEET, KeyBinding.ADRENALINE_RUSH, KeyBinding.SHORT_REST, KeyBinding.LONG_REST, KeyBinding.INVENTORY, KeyBinding.PICK_UP, KeyBinding.CAMERA]) {
    actions[key]();
  }
  assert.deepEqual(calls, ['stats', 'debug', 'sheet', 'rush', `rest:${RestKind.SHORT}`, `rest:${RestKind.LONG}`, 'inventory', 'pick', 'camera']);
  assert.ok(Object.isFrozen(actions));
});
