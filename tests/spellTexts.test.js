import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CombatReport } from '../src/combat/combatReport.js';
import { AttackOutcome } from '../src/combat/rolls.js';
import { DummyState } from '../src/combat/trainingDummy.js';
import { ReportTone, describeReport } from '../src/hud/combatReportText.js';
import { describeSpellStatus } from '../src/hud/spellStatus.js';
import { SPELLS, Spell } from '../src/magic/spells.js';
import { spellSummary } from '../src/ui/spellLabels.js';

const DUMMY = Object.freeze({ hitPoints: 11, maxHitPoints: 20, armorClass: 12, state: DummyState.STANDING });

test('o resumo de cada magia vem dos dados do SRD', () => {
  assert.equal(spellSummary(Spell.FIRE_BOLT), 'Ataque mágico à distância · 120 pés · 1d10 fogo');
  assert.equal(spellSummary(Spell.THUNDERWAVE), 'Cubo de 15 pés a partir de você · teste de Constituição · 2d8 trovão, metade no sucesso');
  assert.equal(spellSummary(Spell.MAGIC_MISSILE), '3 dardos que sempre acertam · 120 pés · 1d4+1 energia cada');
  assert.equal(spellSummary(Spell.CURE_WOUNDS), 'Cura 2d8 + modificador de conjuração');
  Object.keys(SPELLS).forEach((id) => assert.ok(spellSummary(id).length > 0, id));
});

test('a barra de magia mostra a magia ativa, os espaços e os atalhos', () => {
  assert.equal(describeSpellStatus(null), null);
  const status = { spell: SPELLS[Spell.HUNTERS_MARK], slots: 1, maxSlots: 2, freeMarks: 2, concentration: SPELLS[Spell.HUNTERS_MARK], primed: null };
  assert.equal(describeSpellStatus(status), 'Hunter’s Mark (nível 1) · espaços ●○ · Hunter’s Mark grátis 2 · concentrando: Hunter’s Mark · Q troca · clique direito usa');
  assert.match(describeSpellStatus({ ...status, spell: null }), /^Flecha \(arco\) · espaços ●○/);
});

test('relatos de magia: ataque, área, dardos, cura e falta de espaço', () => {
  const attack = { kind: CombatReport.ATTACK, spell: SPELLS[Spell.FIRE_BOLT], result: { d20: 12, mode: 'normal', total: 17, armorClass: 12, outcome: AttackOutcome.HIT, damage: 6, damageType: 'fire' }, extras: [], target: DUMMY };
  assert.equal(describeReport(attack).text, 'Fire Bolt · 17 vs CA 12 · Acerto · 6 fogo · Boneco 11/20 PV');
  const area = { kind: CombatReport.AREA, spell: SPELLS[Spell.THUNDERWAVE], hits: [{ save: { total: 15, dc: 13, success: true }, amount: 4, target: DUMMY }] };
  assert.deepEqual(describeReport(area), { text: 'Thunderwave · 1 boneco(s) · resistiu (15 vs CD 13) 4 · Boneco 11/20 PV', tone: ReportTone.HIT });
  assert.equal(describeReport({ kind: CombatReport.AREA, spell: SPELLS[Spell.BURNING_HANDS], hits: [] }).text, 'Burning Hands · nenhum boneco na área');
  assert.equal(describeReport({ kind: CombatReport.DARTS, spell: SPELLS[Spell.MAGIC_MISSILE], darts: [3, 4, 2], target: DUMMY }).text, 'Magic Missile · 3 + 4 + 2 = 9 energia · Boneco 11/20 PV');
  assert.equal(describeReport({ kind: CombatReport.HEAL, spell: SPELLS[Spell.CURE_WOUNDS], healed: 7 }).text, 'Cure Wounds · +7 PV');
  assert.equal(describeReport({ kind: CombatReport.NO_SLOT, spell: SPELLS[Spell.MAGIC_MISSILE] }).tone, ReportTone.INFO);
});

test('acerto com arma mostra o dano extra e as notas das magias', () => {
  const report = {
    kind: CombatReport.ATTACK,
    result: { d20: 15, mode: 'advantage', total: 18, armorClass: 12, outcome: AttackOutcome.HIT, damage: 5, damageType: 'slashing' },
    extras: [{ label: 'Hunter’s Mark', damage: 3, damageType: 'force' }, { label: 'Ensnaring Strike', note: 'preso! (4 vs CD 12)' }],
    target: DUMMY,
  };
  assert.equal(describeReport(report).text, '18 vs CA 12 · Acerto (vantagem) · 5 cortante · +3 energia (Hunter’s Mark) · Ensnaring Strike: preso! (4 vs CD 12) · Boneco 11/20 PV');
});
