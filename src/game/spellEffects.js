import { Ability } from '../character/abilities.js';
import { coneArea, cubeArea, sphereArea } from '../combat/areas.js';
import { CombatReport } from '../combat/combatReport.js';
import { DamageType } from '../combat/damageTypes.js';
import { aimPoint, launchPath } from '../combat/launchPath.js';
import { withinReach } from '../combat/reach.js';
import { RollMode, rollDice } from '../combat/rolls.js';
import { rollSave, saveDamage } from '../combat/savingThrow.js';
import { VisualKind } from '../effects/effectDirector.js';
import { OnSave, Resolution, Spell } from '../magic/spells.js';
import { blockBox } from '../physics/aabb.js';
import { feetToBlocks } from '../world/scale.js';
import { PayloadKind } from './archery.js';

export const CastOutcome = Object.freeze({
  CAST: 'cast',
  PRIMED: 'primed',
  NOT_CAST: 'not-cast',
});

export const SPELL_FLIGHT = Object.freeze({ speed: 30, dartSpread: 0.04 });
const DUMMY_SAVE_BONUS = 0;
const BODY_CENTER = 0.9;
const AIM_REACH = 6;
const EFFECT_LEAD = 0.6;
const TOUCH_START = 0.85;

function ahead(point, direction, distance) {
  return { x: point.x + direction.x * distance, y: point.y + direction.y * distance, z: point.z + direction.z * distance };
}

export function launchSpell(ctx, spell, extra = {}) {
  const maxDistance = feetToBlocks(spell.rangeFeet);
  const { origin, direction } = launchPath({
    eye: ctx.viewer.eyePosition(),
    look: ctx.viewer.lookDirection(),
    muzzle: ctx.viewer.muzzle?.() ?? null,
    maxDistance,
    isSolidAt: ctx.targets.isSolidAt,
  });
  ctx.projectiles.launch({
    origin,
    direction: { ...direction, y: direction.y + (extra.spread ?? 0) },
    speed: SPELL_FLIGHT.speed,
    gravity: 0,
    maxDistance,
    payload: { kind: PayloadKind.SPELL, spell, caster: ctx.caster, color: spell.color, visualOnly: extra.visualOnly ?? false },
  });
}

function saveModeFor(ctx, spell, position) {
  return spell.save === Ability.DEXTERITY && ctx.isRestrained(position) ? RollMode.DISADVANTAGE : RollMode.NORMAL;
}

export function resolveAreaSave(ctx, spell, positions) {
  const damage = rollDice(ctx.roll, spell.damage);
  const hits = positions.map((position) => {
    const save = rollSave(ctx.roll, DUMMY_SAVE_BONUS, ctx.caster.saveDC, saveModeFor(ctx, spell, position));
    const amount = saveDamage(damage, save.success, spell.onSave === OnSave.HALF_DAMAGE);
    return { save, amount, target: ctx.targets.damage(position, amount) };
  });
  ctx.report({ kind: CombatReport.AREA, spell, hits });
}

function aimedTarget(ctx, spell) {
  const target = ctx.targets.aimed(ctx.viewer.eyePosition(), ctx.viewer.lookDirection(), feetToBlocks(spell.rangeFeet));
  if (target === null) ctx.report({ kind: CombatReport.NO_TARGET, spell });
  return target;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function touchArc(ctx) {
  const eye = ctx.viewer.eyePosition();
  const to = aimPoint(eye, ctx.viewer.lookDirection(), AIM_REACH, ctx.targets.isSolidAt);
  const muzzle = ctx.viewer.muzzle?.() ?? eye;
  const ratio = Math.min(1, (distance(eye, to) * TOUCH_START) / (distance(eye, muzzle) || 1));
  return { from: { x: eye.x + (muzzle.x - eye.x) * ratio, y: eye.y + (muzzle.y - eye.y) * ratio, z: eye.z + (muzzle.z - eye.z) * ratio }, to };
}

function castTouch(ctx, spell) {
  const target = ctx.targets.aimed(ctx.viewer.eyePosition(), ctx.viewer.lookDirection(), AIM_REACH);
  if (target === null || !withinReach(ctx.body, blockBox(target.x, target.y, target.z), spell.rangeFeet)) {
    ctx.report({ kind: CombatReport.OUT_OF_REACH, weapon: { name: spell.name, reachFeet: spell.rangeFeet } });
    return CastOutcome.NOT_CAST;
  }
  const profile = { attackBonus: ctx.caster.attackBonus, damage: spell.damage, damageModifier: 0, damageType: spell.damageType, luck: ctx.caster.luck };
  ctx.report({ kind: CombatReport.ATTACK, spell, ...ctx.targets.spellAttack(profile, target) });
  const arc = touchArc(ctx);
  if (spell.damageType === DamageType.LIGHTNING) ctx.visual({ kind: VisualKind.LIGHTNING, spell: spell.id, ...arc });
  else ctx.visual({ kind: VisualKind.IMPACT, spell: spell.id, at: arc.to });
  return CastOutcome.CAST;
}

function castDarts(ctx, spell) {
  const target = aimedTarget(ctx, spell);
  if (target === null) return CastOutcome.NOT_CAST;
  const darts = Array.from({ length: spell.darts }, () => rollDice(ctx.roll, spell.damage));
  const total = darts.reduce((sum, value) => sum + value, 0);
  darts.forEach((_, index) => launchSpell(ctx, spell, { visualOnly: true, spread: (index - 1) * SPELL_FLIGHT.dartSpread }));
  ctx.report({ kind: CombatReport.DARTS, spell, darts, target: ctx.targets.damage(target, total) });
  return CastOutcome.CAST;
}

function castCube(ctx, spell) {
  const { position } = ctx.viewer;
  const origin = { x: position.x, y: position.y + BODY_CENTER, z: position.z };
  const size = feetToBlocks(spell.areaFeet);
  const direction = ctx.viewer.lookDirection();
  resolveAreaSave(ctx, spell, ctx.targets.within(origin, size + 1, cubeArea(origin, direction, size)));
  ctx.visual({ kind: VisualKind.WAVE, spell: spell.id, origin: ahead(origin, direction, EFFECT_LEAD), direction, size });
  return CastOutcome.CAST;
}

function castCone(ctx, spell) {
  const origin = ctx.viewer.eyePosition();
  const size = feetToBlocks(spell.areaFeet);
  const direction = ctx.viewer.lookDirection();
  resolveAreaSave(ctx, spell, ctx.targets.within(origin, size + 1, coneArea(origin, direction, size)));
  const tip = ctx.viewer.muzzle?.() ?? ahead(origin, direction, EFFECT_LEAD);
  ctx.visual({ kind: VisualKind.CONE, spell: spell.id, origin: tip, direction, size });
  return CastOutcome.CAST;
}

function castHealing(ctx, spell) {
  if (!ctx.isHurt()) {
    ctx.report({ kind: CombatReport.FULL_HEALTH, spell });
    return CastOutcome.NOT_CAST;
  }
  const healed = ctx.heal(rollDice(ctx.roll, spell.healing) + ctx.caster.modifier);
  ctx.report({ kind: CombatReport.HEAL, spell, healed });
  const { x, y, z } = ctx.viewer.position;
  const { minY, maxY } = ctx.viewer.bounds();
  ctx.visual({ kind: VisualKind.HEAL, spell: spell.id, at: { x, y, z }, height: maxY - minY });
  return CastOutcome.CAST;
}

function castMark(ctx, spell) {
  const target = aimedTarget(ctx, spell);
  if (target === null) return CastOutcome.NOT_CAST;
  ctx.concentrate(spell, target);
  ctx.report({ kind: CombatReport.MARKED, spell });
  ctx.visual({ kind: VisualKind.MARK, spell: spell.id, target });
  return CastOutcome.CAST;
}

function castProjectile(ctx, spell) {
  launchSpell(ctx, spell);
  return CastOutcome.CAST;
}

function primeEnsnare(ctx, spell) {
  ctx.report({ kind: CombatReport.PRIMED, spell });
  return CastOutcome.PRIMED;
}

export const SPELL_HANDLERS = Object.freeze({
  [Resolution.RANGED_ATTACK]: castProjectile,
  [Resolution.SAVE_SPHERE]: castProjectile,
  [Resolution.MELEE_ATTACK]: castTouch,
  [Resolution.DARTS]: castDarts,
  [Resolution.SAVE_CUBE]: castCube,
  [Resolution.SAVE_CONE]: castCone,
  [Resolution.HEALING]: castHealing,
  [Resolution.MARK]: castMark,
  [Resolution.ENSNARE]: primeEnsnare,
});

export function explodeSphere(ctx, spell, center) {
  const radius = feetToBlocks(spell.areaFeet);
  resolveAreaSave(ctx, spell, ctx.targets.within(center, radius + 1, sphereArea(center, radius)));
  ctx.visual({ kind: VisualKind.SPHERE, spell: spell.id, at: { ...center }, size: radius });
}

export const ENSNARING = Spell.ENSNARING_STRIKE;
