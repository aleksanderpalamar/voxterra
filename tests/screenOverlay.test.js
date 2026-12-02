import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ScreenExit, inventoryOverlay } from '../src/game/screenOverlay.js';
import { KeyBinding } from '../src/input/keyBindings.js';

test('no inventário, I volta ao jogo, Esc vai ao menu e os números definem atalhos', () => {
  const calls = [];
  const overlay = inventoryOverlay({
    inventoryScreen: { open: () => calls.push('open'), close: () => calls.push('close'), assignShortcut: (slot) => calls.push(`slot:${slot}`) },
    inventory: { hotbar: { size: 5 } },
  });
  overlay.open();
  assert.equal(overlay.key('Digit2'), ScreenExit.STAY);
  assert.equal(overlay.key(KeyBinding.INVENTORY), ScreenExit.TO_GAME);
  assert.equal(overlay.key(KeyBinding.ESCAPE), ScreenExit.TO_MENU);
  overlay.close();
  assert.deepEqual(calls, ['open', 'slot:1', 'close']);
});
