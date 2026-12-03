import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withNoticeCooldown } from '../src/hud/noticeCooldown.js';

test('o mesmo aviso não se repete enquanto o jogador insiste; depois de um tempo volta a aparecer', () => {
  let now = 0;
  const shown = [];
  const notify = withNoticeCooldown((notice) => shown.push(notice), () => now);
  notify('needs-axe');
  now = 0.1; notify('needs-axe');
  now = 0.9; notify('needs-axe');
  assert.deepEqual(shown, ['needs-axe']);
  now = 1.0; notify('needs-pickaxe');
  assert.deepEqual(shown, ['needs-axe', 'needs-pickaxe'], 'outro aviso aparece na hora');
  now = 3.0; notify('needs-pickaxe');
  assert.deepEqual(shown, ['needs-axe', 'needs-pickaxe', 'needs-pickaxe']);
});
