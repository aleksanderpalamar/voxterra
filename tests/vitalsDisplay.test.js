import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeVitals } from '../src/hud/vitalsDisplay.js';
import { RestKind } from '../src/survival/rest.js';
import { Condition, ShortRestBlocker } from '../src/survival/vitals.js';
import { RestRefusal } from '../src/survival/rest.js';

const BASE = Object.freeze({
  hitPoints: 9, maxHitPoints: 12, temporaryHitPoints: 0, hitDiceSpent: 0, exhaustion: 0, relentlessUsed: false,
  condition: Condition.CONSCIOUS, deathSaves: { successes: 0, failures: 0 },
  breath: { remaining: 60, capacity: 60, submerged: false, suffocating: false },
  rest: null, respawnIn: null, wakeIn: null, lastDeath: null, hitDiceLeft: 1, restNotice: null, notice: null,
});

test('mostra a barra e o texto dos PV', () => {
  const view = describeVitals(BASE);
  assert.deepEqual(view.bar, { health: 0.75, temporary: 0 });
  assert.equal(view.label, 'PV 9/12');
  assert.deepEqual(view.notes, []);
  assert.equal(view.overlay, null);
});

test('PV temporários aparecem no texto e na barra', () => {
  const view = describeVitals({ ...BASE, temporaryHitPoints: 3 });
  assert.equal(view.label, 'PV 9/12 (+3)');
  assert.deepEqual(view.bar, { health: 0.75, temporary: 0.25 });
});

test('Exaustão, fôlego e descanso viram avisos', () => {
  const view = describeVitals({
    ...BASE,
    exhaustion: 2,
    breath: { remaining: 42.2, capacity: 60, submerged: true, suffocating: false },
    rest: { kind: RestKind.SHORT, remaining: 12.1 },
  });
  assert.deepEqual(view.notes, ['Exaustão 2', 'Fôlego 0:43', 'Descanso curto · 13 s (mover cancela)']);
  const drowning = describeVitals({ ...BASE, breath: { remaining: 0, capacity: 60, submerged: true, suffocating: true } });
  assert.deepEqual(drowning.notes, ['Sufocando!']);
});

test('inconsciente, estável e morto mostram o aviso central', () => {
  const unconscious = describeVitals({ ...BASE, hitPoints: 0, condition: Condition.UNCONSCIOUS, deathSaves: { successes: 2, failures: 1 } });
  assert.deepEqual(unconscious.overlay, { title: 'Inconsciente', detail: 'Testes contra a morte · sucessos ●●○ · falhas ●○○' });
  const stable = describeVitals({ ...BASE, hitPoints: 0, condition: Condition.STABLE, wakeIn: 74.2 });
  assert.deepEqual(stable.overlay, { title: 'Estável', detail: 'Você recobra a consciência com 1 PV em 1:15' });
  const dead = describeVitals({ ...BASE, hitPoints: 0, condition: Condition.DEAD, respawnIn: 2.4 });
  assert.deepEqual(dead.overlay, { title: 'Você morreu', detail: 'Renascendo no início do mundo em 3 s' });
});

test('avisa quando o Dado de Vida está gasto e quando o descanso curto não vai curar', () => {
  assert.deepEqual(describeVitals({ ...BASE, hitDiceLeft: 0 }).notes, ['Dado de Vida gasto · volta no descanso longo']);
  const noDice = describeVitals({ ...BASE, hitDiceLeft: 0, rest: { kind: RestKind.SHORT, remaining: 20 }, restNotice: ShortRestBlocker.NO_HIT_DICE });
  assert.deepEqual(noDice.notes, ['Dado de Vida gasto · volta no descanso longo', 'Descanso curto · 20 s (mover cancela) · não vai curar']);
  const full = describeVitals({ ...BASE, hitPoints: 12, rest: { kind: RestKind.SHORT, remaining: 20 }, restNotice: ShortRestBlocker.FULL_HEALTH });
  assert.deepEqual(full.notes, ['Descanso curto · 20 s (mover cancela) · PV já estão cheios']);
});

test('recusa do descanso longo fora do acampamento vira aviso', () => {
  assert.deepEqual(describeVitals({ ...BASE, notice: RestRefusal.NO_CAMP }).notes, [
    'O descanso longo exige um acampamento: fique perto de uma fogueira ou da sua cama',
  ]);
});
