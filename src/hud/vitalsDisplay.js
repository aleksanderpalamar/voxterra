import { RestKind, RestRefusal } from '../survival/rest.js';
import { Condition, ShortRestBlocker } from '../survival/vitals.js';

const REST_LABELS = Object.freeze({ [RestKind.SHORT]: 'Descanso curto', [RestKind.LONG]: 'Descanso longo' });
const SAVES_TO_RESOLVE = 3;
const REST_NOTICES = Object.freeze({
  [ShortRestBlocker.NO_HIT_DICE]: 'não vai curar',
  [ShortRestBlocker.FULL_HEALTH]: 'PV já estão cheios',
});

function pips(count) {
  return '●'.repeat(count) + '○'.repeat(Math.max(0, SAVES_TO_RESOLVE - count));
}

function clock(seconds) {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function breathNote({ remaining, submerged, suffocating }) {
  if (suffocating) return 'Sufocando!';
  return submerged ? `Fôlego ${clock(remaining)}` : null;
}

function restNote(rest, notice) {
  if (rest === null) return null;
  const base = `${REST_LABELS[rest.kind]} · ${Math.ceil(rest.remaining)} s (mover cancela)`;
  return notice === null ? base : `${base} · ${REST_NOTICES[notice]}`;
}

const NOTICES = Object.freeze({
  [RestRefusal.NO_CAMP]: 'O descanso longo exige um acampamento: fique perto de uma fogueira ou da sua cama',
});

function hitDiceNote(hitDiceLeft) {
  return hitDiceLeft === 0 ? 'Dado de Vida gasto · volta no descanso longo' : null;
}

function overlayFor(status) {
  switch (status.condition) {
    case Condition.UNCONSCIOUS: {
      const { successes, failures } = status.deathSaves;
      return { title: 'Inconsciente', detail: `Testes contra a morte · sucessos ${pips(successes)} · falhas ${pips(failures)}` };
    }
    case Condition.STABLE:
      return { title: 'Estável', detail: `Você recobra a consciência com 1 PV em ${clock(status.wakeIn ?? 0)}` };
    case Condition.DEAD:
      return { title: 'Você morreu', detail: `Renascendo no início do mundo em ${Math.ceil(status.respawnIn ?? 0)} s` };
    default:
      return null;
  }
}

export function describeVitals(status) {
  const { hitPoints, maxHitPoints, temporaryHitPoints, exhaustion } = status;
  const temporary = temporaryHitPoints > 0 ? ` (+${temporaryHitPoints})` : '';
  return {
    bar: { health: hitPoints / maxHitPoints, temporary: temporaryHitPoints / maxHitPoints },
    label: `PV ${hitPoints}/${maxHitPoints}${temporary}`,
    notes: [
      exhaustion > 0 ? `Exaustão ${exhaustion}` : null,
      hitDiceNote(status.hitDiceLeft),
      breathNote(status.breath),
      restNote(status.rest, status.restNotice),
      status.notice === null ? null : NOTICES[status.notice],
    ].filter((note) => note !== null),
    overlay: overlayFor(status),
  };
}
