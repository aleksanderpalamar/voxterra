import { CombatReport } from '../combat/combatReport.js';
import { AttackOutcome, RollMode } from '../combat/rolls.js';
import { DummyState } from '../combat/trainingDummy.js';
import { DAMAGE_NAMES } from '../ui/spellLabels.js';

export const ReportTone = Object.freeze({
  HIT: 'hit',
  CRITICAL: 'critical',
  MISS: 'miss',
  INFO: 'info',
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

const MAX_AREA_LINES = 2;

function baseRollText({ d20, total, armorClass, outcome }) {
  if (outcome === AttackOutcome.CRITICAL) return '20 natural · Crítico!';
  if (d20 === 1) return '1 natural · Errou';
  const verdict = outcome === AttackOutcome.HIT ? 'Acerto' : 'Errou';
  return `${total} vs CA ${armorClass} · ${verdict}`;
}

function rollText(result) {
  return `${baseRollText(result)}${MODE_NOTES[result.mode] ?? ''}`;
}

function damageText(amount, damageType) {
  return `${amount} ${DAMAGE_NAMES[damageType]}`;
}

function targetText({ hitPoints, maxHitPoints, state }) {
  if (state === DummyState.DOWNED) return 'Boneco derrubado!';
  return `Boneco ${hitPoints}/${maxHitPoints} PV`;
}

function extraText({ label, damage, damageType, note }) {
  return note === undefined ? `+${damageText(damage, damageType)} (${label})` : `${label}: ${note}`;
}

function attackText({ spell, result, extras = [], target }) {
  const parts = spell === undefined ? [rollText(result)] : [spell.name, rollText(result)];
  if (result.outcome === AttackOutcome.MISS) return parts.join(' · ');
  return [...parts, damageText(result.damage, result.damageType), ...extras.map(extraText), targetText(target)].join(' · ');
}

function areaHitText({ save, amount, target }) {
  const verdict = save.success ? 'resistiu' : 'falhou';
  return `${verdict} (${save.total} vs CD ${save.dc}) ${amount} · ${targetText(target)}`;
}

function areaText({ spell, hits }) {
  if (hits.length === 0) return `${spell.name} · nenhum boneco na área`;
  const lines = hits.slice(0, MAX_AREA_LINES).map(areaHitText);
  return [spell.name, `${hits.length} boneco(s)`, ...lines].join(' · ');
}

function dartsText({ spell, darts, target }) {
  const total = darts.reduce((sum, value) => sum + value, 0);
  return `${spell.name} · ${darts.join(' + ')} = ${damageText(total, spell.damageType)} · ${targetText(target)}`;
}

const REPORT_TEXTS = Object.freeze({
  [CombatReport.ATTACK]: attackText,
  [CombatReport.OUT_OF_REACH]: ({ weapon }) => `Fora do alcance de ${weapon.name} (${weapon.reachFeet} pés)`,
  [CombatReport.RANGED_WEAPON]: ({ weapon }) => `${weapon.name}: clique direito para atirar`,
  [CombatReport.NO_AMMO]: () => 'Sem flechas',
  [CombatReport.DUMMY_DOWN]: () => 'Boneco derrubado · volta inteiro em 1 minuto',
  [CombatReport.NO_SLOT]: ({ spell }) => `${spell.name}: sem espaços de magia · descanse para recuperar`,
  [CombatReport.NO_TARGET]: ({ spell }) => `${spell.name}: mire num boneco a até ${spell.rangeFeet} pés`,
  [CombatReport.AREA]: areaText,
  [CombatReport.DARTS]: dartsText,
  [CombatReport.HEAL]: ({ spell, healed }) => `${spell.name} · +${healed} PV`,
  [CombatReport.FULL_HEALTH]: ({ spell }) => `${spell.name}: seus PV já estão cheios`,
  [CombatReport.MARKED]: ({ spell }) => `${spell.name}: alvo marcado · +1d6 energia por acerto com arma`,
  [CombatReport.PRIMED]: ({ spell }) => `${spell.name} pronto: acerte um ataque com arma`,
  [CombatReport.CONCENTRATION_LOST]: ({ spell, save }) => `Concentração perdida: ${spell.name} (${save.total} vs CD ${save.dc})`,
  [CombatReport.ARCANE_RECOVERY]: () => 'Arcane Recovery: 1 espaço de magia recuperado',
});

const SUCCESS_REPORTS = new Set([CombatReport.AREA, CombatReport.DARTS, CombatReport.HEAL, CombatReport.MARKED]);

function toneOf(report) {
  if (report.kind === CombatReport.ATTACK) return OUTCOME_TONES[report.result.outcome];
  return SUCCESS_REPORTS.has(report.kind) ? ReportTone.HIT : ReportTone.INFO;
}

export function describeReport(report) {
  return { text: REPORT_TEXTS[report.kind](report), tone: toneOf(report) };
}
