import { describeReport } from '../hud/combatReportText.js';
import { CombatReportView } from '../hud/combatReportView.js';
import { createRoll } from '../survival/dice.js';
import { CombatSession } from './combatSession.js';

export function createCombatComponents({ window, requireElement, world, inventory, random }) {
  const view = new CombatReportView({ element: requireElement('combat-report'), window });
  const onReport = (report) => view.show(describeReport(report));
  return { combat: new CombatSession({ world, inventory, roll: createRoll(random), onReport }) };
}
