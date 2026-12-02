import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CombatReport } from '../src/combat/combatReport.js';
import { AttackOutcome } from '../src/combat/rolls.js';
import { DummyState } from '../src/combat/trainingDummy.js';
import { DamageType, LONGBOW, LONGSWORD } from '../src/combat/weapons.js';
import { ReportTone, describeReport } from '../src/hud/combatReportText.js';

const STANDING = Object.freeze({ hitPoints: 13, maxHitPoints: 20, armorClass: 12, state: DummyState.STANDING });

function attack(result, target = STANDING) {
  return describeReport({ kind: CombatReport.ATTACK, weapon: LONGSWORD, result: { armorClass: 12, damageType: DamageType.SLASHING, ...result }, target });
}

test('o acerto mostra a rolagem, a CA, o dano e os PV do boneco', () => {
  assert.deepEqual(attack({ d20: 12, total: 15, outcome: AttackOutcome.HIT, damage: 7 }), {
    text: '15 vs CA 12 · Acerto · 7 cortante · Boneco 13/20 PV', tone: ReportTone.HIT,
  });
});

test('desvantagem aparece junto da rolagem', () => {
  assert.equal(attack({ d20: 12, mode: 'disadvantage', total: 15, outcome: AttackOutcome.HIT, damage: 7 }).text, '15 vs CA 12 · Acerto (desvantagem) · 7 cortante · Boneco 13/20 PV');
});

test('erro, 1 natural e crítico têm textos e tons próprios', () => {
  assert.deepEqual(attack({ d20: 8, total: 11, outcome: AttackOutcome.MISS, damage: 0 }), { text: '11 vs CA 12 · Errou', tone: ReportTone.MISS });
  assert.equal(attack({ d20: 1, total: 4, outcome: AttackOutcome.MISS, damage: 0 }).text, '1 natural · Errou');
  const critical = attack({ d20: 20, total: 23, outcome: AttackOutcome.CRITICAL, damage: 14 }, { ...STANDING, hitPoints: 0, state: DummyState.DOWNED });
  assert.deepEqual(critical, { text: '20 natural · Crítico! · 14 cortante · Boneco derrubado!', tone: ReportTone.CRITICAL });
});

test('avisos de alcance, arma à distância e boneco derrubado', () => {
  assert.equal(describeReport({ kind: CombatReport.OUT_OF_REACH, weapon: LONGSWORD }).text, 'Fora do alcance de Longsword (5 pés)');
  assert.equal(describeReport({ kind: CombatReport.RANGED_WEAPON, weapon: LONGBOW }).text, 'Longbow: clique direito para atirar');
  assert.equal(describeReport({ kind: CombatReport.NO_AMMO, weapon: LONGBOW }).text, 'Sem flechas');
  assert.deepEqual(describeReport({ kind: CombatReport.DUMMY_DOWN }), { text: 'Boneco derrubado · volta inteiro em 1 minuto', tone: ReportTone.INFO });
});
