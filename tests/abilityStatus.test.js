import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatRushStatus } from '../src/hud/abilityStatus.js';

test('formatRushStatus mostra usos, efeito ativo e como recarregar', () => {
  assert.equal(formatRushStatus({ usesLeft: 2, maxUses: 2, activeRemaining: 0 }), 'R · Adrenaline Rush 2/2');
  assert.equal(formatRushStatus({ usesLeft: 1, maxUses: 2, activeRemaining: 3.2 }), 'Adrenaline Rush ativa · 4 s');
  assert.equal(formatRushStatus({ usesLeft: 0, maxUses: 2, activeRemaining: 0 }), 'R · Adrenaline Rush 0/2 · recarrega ao descansar');
});
