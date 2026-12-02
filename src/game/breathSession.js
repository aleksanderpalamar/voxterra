import { coneArea, lineArea } from '../combat/areas.js';
import { BREATH_AREAS, BreathShape, BreathUses, breathAction, breathSaveDC } from '../combat/breathWeapon.js';
import { CombatReport } from '../combat/combatReport.js';
import { VisualKind } from '../effects/effectDirector.js';
import { styleOfDamage } from '../effects/effectStyles.js';
import { resolveSpeciesTraits } from '../character/species.js';
import { RestKind } from '../survival/rest.js';
import { feetToBlocks } from '../world/scale.js';
import { resolveAreaSave } from './spellEffects.js';

const BREATH_NAME = 'Breath Weapon';
const MOUTH_LEAD = 0.5;

function ahead(point, direction, distance) {
  return { x: point.x + direction.x * distance, y: point.y + direction.y * distance, z: point.z + direction.z * distance };
}

function areaFor(shape, origin, direction) {
  const { lengthFeet, widthFeet } = BREATH_AREAS[shape];
  const length = feetToBlocks(lengthFeet);
  if (shape === BreathShape.LINE) return { size: length, inArea: lineArea(origin, direction, length, feetToBlocks(widthFeet)) };
  return { size: length, inArea: coneArea(origin, direction, length) };
}

export function describeBreathStatus({ available, max }) {
  const uses = `R · ${BREATH_NAME} ${available}/${max} (Shift+R em linha)`;
  return available === 0 ? `R · ${BREATH_NAME} 0/${max} · recarrega no descanso longo` : uses;
}

export class BreathSession {
  constructor({ targets, roll, clock, isRestrained, onReport = () => {}, onVisual = () => {}, onStatus = () => {} }) {
    Object.assign(this, { targets, roll, clock, isRestrained, onReport, onVisual, onStatus });
    this.action = null;
    this.uses = null;
    this.saveDC = 0;
  }

  arm(character, stats) {
    const damageType = resolveSpeciesTraits(character.species, character.lineage)?.breathDamage ?? null;
    this.action = damageType === null ? null : breathAction(damageType, character.level);
    this.uses = this.action === null ? null : new BreathUses(stats.proficiencyBonus);
    this.saveDC = breathSaveDC(stats);
    this.publish();
  }

  breathe(viewer, shape) {
    if (this.action === null) return false;
    if (this.uses.available === 0) {
      this.onReport({ kind: CombatReport.NO_BREATH });
      return true;
    }
    if (!this.clock.spend()) return true;
    this.uses.spend();
    this.exhale(viewer, shape);
    this.publish();
    return true;
  }

  exhale(viewer, shape) {
    const direction = viewer.lookDirection();
    const origin = ahead(viewer.eyePosition(), direction, MOUTH_LEAD);
    const { size, inArea } = areaFor(shape, origin, direction);
    const ctx = { roll: this.roll, targets: this.targets, report: this.onReport, caster: { saveDC: this.saveDC }, isRestrained: this.isRestrained };
    resolveAreaSave(ctx, this.action, this.targets.within(origin, size + 1, inArea));
    const kind = shape === BreathShape.LINE ? VisualKind.LINE : VisualKind.CONE;
    this.onVisual({ kind, style: styleOfDamage(this.action.damageType), origin, direction, size });
  }

  rested(kind) {
    if (this.uses === null || kind !== RestKind.LONG) return;
    this.uses.restore();
    this.publish();
  }

  publish() {
    if (this.uses !== null) this.onStatus(describeBreathStatus(this.uses));
  }
}
