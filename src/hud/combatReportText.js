import { AttackOutcome, RollMode } from '../combat/rolls.js';
import { DamageType } from '../combat/weapons.js';
import { DummyState } from '../combat/trainingDummy.js';
import { CombatReport } from '../combat/combatReport.js';

export const ReportTone = Object.freeze({
  HIT: 'hit',
  CRITICAL: 'critical',
  MISS: 'miss',
  INFO: 'info',
});

const DAMAGE_NAMES = Object.freeze({
  [DamageType.BLUDGEONING]: 'contundente',
  [DamageType.PIERCING]: 'perfurante',
  [DamageType.SLASHING]: 'cortante',
});

const MODE_NOTES = Object.freeze({
  [RollMode.ADVANTAGE]: ' (vantagem)',
  [RollMode.DISADVANTAGE]: ' (desvantagem)',
});

const OUTCOME_TONES = Object.freeze({
  [AttackOutcome.HIT]: ReportTone.HIT,
  [AttackOutcome.CRITICAL]: ReportTone.CRITICAL,
  [AttackOutcome.MISS]: ReportTone.MISS,
});

function baseRollText({ d20, total, armorClass, outcome }) {
  if (outcome === AttackOutcome.CRITICAL) return '20 natural · Crítico!';
  if (d20 === 1) return '1 natural · Errou';
  const verdict = outcome === AttackOutcome.HIT ? 'Acerto' : 'Errou';
  return `${total} vs CA ${armorClass} · ${verdict}`;
}

function rollText(result) {
  const note = MODE_NOTES[result.mode] ?? '';
  return `${baseRollText(result)}${note}`;
}

function targetText({ hitPoints, maxHitPoints, state }) {
  if (state === DummyState.DOWNED) return 'Boneco derrubado!';
  return `Boneco ${hitPoints}/${maxHitPoints} PV`;
}

function attackText({ result, target }) {
  const parts = [rollText(result)];
  if (result.outcome !== AttackOutcome.MISS) parts.push(`${result.damage} ${DAMAGE_NAMES[result.damageType]}`, targetText(target));
  return parts.join(' · ');
}

const REPORT_TEXTS = Object.freeze({
  [CombatReport.ATTACK]: attackText,
  [CombatReport.OUT_OF_REACH]: ({ weapon }) => `Fora do alcance da ${weapon.name} (${weapon.reachFeet} pés)`,
  [CombatReport.RANGED_WEAPON]: ({ weapon }) => `${weapon.name}: clique direito para atirar`,
  [CombatReport.NO_AMMO]: () => 'Sem flechas',
  [CombatReport.DUMMY_DOWN]: () => 'Boneco derrubado · volta inteiro em 1 minuto',
});

export function describeReport(report) {
  const tone = report.kind === CombatReport.ATTACK ? OUTCOME_TONES[report.result.outcome] : ReportTone.INFO;
  return { text: REPORT_TEXTS[report.kind](report), tone };
}
