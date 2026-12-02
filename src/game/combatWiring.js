import { describeReport } from '../hud/combatReportText.js';
import { CombatReportView } from '../hud/combatReportView.js';
import { SpellStatusView, describeSpellStatus } from '../hud/spellStatus.js';
import { createRoll } from '../survival/dice.js';
import { CombatSession } from './combatSession.js';

export function createCombatComponents({ window, requireElement, world, inventory, characterSession, onSwing, onVisual, random }) {
  const reportView = new CombatReportView({ element: requireElement('combat-report'), window });
  const spellView = new SpellStatusView(requireElement('spell-status'));
  const combat = new CombatSession({
    world,
    inventory,
    roll: createRoll(random),
    heal: (amount) => characterSession.heal(amount),
    isHurt: () => characterSession.isHurt(),
    onReport: (report) => reportView.show(describeReport(report)),
    onSpellStatus: (status) => spellView.show(describeSpellStatus(status)),
    onSwing,
    onVisual,
    onAbilityStatus: (text) => characterSession.hud.setAbilityStatus(text),
  });
  characterSession.onDamaged((amount) => combat.casterDamaged(amount));
  characterSession.onRested((kind) => combat.rested(kind));
  return { combat };
}
