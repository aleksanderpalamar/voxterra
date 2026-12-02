import { DamageType } from '../combat/damageTypes.js';
import { Spell } from '../magic/spells.js';

export const EffectStyle = Object.freeze({
  FIRE: 'fire',
  FROST: 'frost',
  LIGHTNING: 'lightning',
  STARLIGHT: 'starlight',
  POISON: 'poison',
  ACID: 'acid',
  ARCANE: 'arcane',
  THUNDER: 'thunder',
  HEALING: 'healing',
  MARK: 'mark',
  VINES: 'vines',
  NECROTIC: 'necrotic',
});

function range(min, max) {
  return Object.freeze([min, max]);
}

function style({ palette, fade, trail, burst }) {
  return Object.freeze({ palette: Object.freeze(palette), fade, trail: Object.freeze(trail), burst: Object.freeze(burst) });
}

export const EFFECT_STYLES = Object.freeze({
  [EffectStyle.FIRE]: style({
    palette: [0xffd06a, 0xff9a2a, 0xff5a12],
    fade: 0x6a1a08,
    trail: { rate: 110, life: range(0.3, 0.55), size: range(0.14, 0.26), endSize: 0.05, spread: 0.5, rise: 1.4, gravity: 0, drag: 1.5 },
    burst: { count: 70, life: range(0.4, 0.7), size: range(0.16, 0.3), endSize: 0.04, speed: range(2.5, 6), rise: 1.5, gravity: 0, drag: 2.5 },
  }),
  [EffectStyle.FROST]: style({
    palette: [0xffffff, 0xe8f8ff, 0xb5ecff],
    fade: 0x7fc9ff,
    trail: { rate: 160, life: range(0.9, 1.6), size: range(0.06, 0.12), endSize: 0.05, spread: 0.9, rise: 0, gravity: 0.7, drag: 1.2 },
    burst: { count: 90, life: range(0.9, 1.6), size: range(0.06, 0.13), endSize: 0.05, speed: range(1.5, 4), rise: 0.5, gravity: 0.8, drag: 1.5 },
  }),
  [EffectStyle.LIGHTNING]: style({
    palette: [0xffffff, 0xdde9ff, 0x9fc2ff],
    fade: 0x3f6bff,
    trail: { rate: 0, life: range(0.1, 0.2), size: range(0.05, 0.1), endSize: 0.02, spread: 0, rise: 0, gravity: 0, drag: 0 },
    burst: { count: 45, life: range(0.15, 0.35), size: range(0.06, 0.12), endSize: 0.02, speed: range(3, 7), rise: 0, gravity: 4, drag: 2 },
  }),
  [EffectStyle.STARLIGHT]: style({
    palette: [0xffffff, 0xfff6c2, 0xffe066],
    fade: 0xffb000,
    trail: { rate: 70, life: range(0.4, 0.8), size: range(0.06, 0.14), endSize: 0.01, spread: 0.4, rise: 0.2, gravity: 0, drag: 2 },
    burst: { count: 50, life: range(0.4, 0.8), size: range(0.08, 0.16), endSize: 0.01, speed: range(2, 5), rise: 0, gravity: 0, drag: 3 },
  }),
  [EffectStyle.POISON]: style({
    palette: [0xb5f07a, 0x7fcf4a, 0x4f9a2f],
    fade: 0x2a4a1a,
    trail: { rate: 60, life: range(0.6, 1), size: range(0.18, 0.3), endSize: 0.45, spread: 0.6, rise: 0.3, gravity: 0, drag: 2 },
    burst: { count: 45, life: range(0.8, 1.3), size: range(0.25, 0.4), endSize: 0.6, speed: range(0.8, 2), rise: 0.3, gravity: 0, drag: 2 },
  }),
  [EffectStyle.ACID]: style({
    palette: [0xe6ff7a, 0xbfe63a, 0x8fbf1f],
    fade: 0x4a6a0f,
    trail: { rate: 70, life: range(0.3, 0.6), size: range(0.07, 0.12), endSize: 0.04, spread: 0.4, rise: 0, gravity: 6, drag: 0.5 },
    burst: { count: 80, life: range(0.5, 0.9), size: range(0.08, 0.15), endSize: 0.04, speed: range(2, 5), rise: 3, gravity: 9, drag: 0.5 },
  }),
  [EffectStyle.ARCANE]: style({
    palette: [0xffffff, 0xe2c2ff, 0xb57bff],
    fade: 0x5a1fbf,
    trail: { rate: 120, life: range(0.2, 0.4), size: range(0.08, 0.14), endSize: 0.02, spread: 0.2, rise: 0, gravity: 0, drag: 2 },
    burst: { count: 40, life: range(0.3, 0.5), size: range(0.08, 0.14), endSize: 0.02, speed: range(2, 5), rise: 0, gravity: 0, drag: 3 },
  }),
  [EffectStyle.THUNDER]: style({
    palette: [0xffffff, 0xd6e4ff, 0x9fbcff],
    fade: 0x4a6bd8,
    trail: { rate: 0, life: range(0.3, 0.5), size: range(0.12, 0.22), endSize: 0.05, spread: 0, rise: 0, gravity: 0, drag: 1 },
    burst: { count: 60, life: range(0.3, 0.5), size: range(0.1, 0.2), endSize: 0.04, speed: range(3, 6), rise: 0, gravity: 0, drag: 2 },
  }),
  [EffectStyle.HEALING]: style({
    palette: [0xeafff1, 0xa6ffcb, 0x4fe08f],
    fade: 0x1f9a5a,
    trail: { rate: 0, life: range(0.7, 1.1), size: range(0.07, 0.13), endSize: 0.02, spread: 0, rise: 1.2, gravity: 0, drag: 0.5 },
    burst: { count: 30, life: range(0.6, 1), size: range(0.08, 0.14), endSize: 0.02, speed: range(0.5, 1.5), rise: 1.5, gravity: 0, drag: 1 },
  }),
  [EffectStyle.MARK]: style({
    palette: [0xffd6d6, 0xff7a7a, 0xff3a3a],
    fade: 0x8a0f0f,
    trail: { rate: 0, life: range(0.6, 0.9), size: range(0.08, 0.14), endSize: 0.03, spread: 0, rise: 0.6, gravity: 0, drag: 0.5 },
    burst: { count: 30, life: range(0.4, 0.7), size: range(0.08, 0.14), endSize: 0.02, speed: range(1.5, 3), rise: 0, gravity: 0, drag: 2 },
  }),
  [EffectStyle.NECROTIC]: style({
    palette: [0xd9c8ff, 0x8f6fc8, 0x4f3a78],
    fade: 0x140a20,
    trail: { rate: 0, life: range(0.4, 0.7), size: range(0.12, 0.2), endSize: 0.3, spread: 0.3, rise: 0.4, gravity: 0, drag: 2 },
    burst: { count: 45, life: range(0.5, 0.9), size: range(0.12, 0.22), endSize: 0.3, speed: range(1, 3), rise: 0.6, gravity: 0, drag: 2 },
  }),
  [EffectStyle.VINES]: style({
    palette: [0xbfe67a, 0x7fbf3a, 0x4f8a2a],
    fade: 0x2f5a1a,
    trail: { rate: 0, life: range(0.9, 1.3), size: range(0.1, 0.16), endSize: 0.06, spread: 0, rise: 0, gravity: 0, drag: 0.5 },
    burst: { count: 25, life: range(0.5, 0.8), size: range(0.08, 0.14), endSize: 0.03, speed: range(1, 2.5), rise: 1, gravity: 2, drag: 1 },
  }),
});

const SPELL_STYLES = Object.freeze({
  [Spell.FIRE_BOLT]: EffectStyle.FIRE,
  [Spell.PRODUCE_FLAME]: EffectStyle.FIRE,
  [Spell.BURNING_HANDS]: EffectStyle.FIRE,
  [Spell.RAY_OF_FROST]: EffectStyle.FROST,
  [Spell.SHOCKING_GRASP]: EffectStyle.LIGHTNING,
  [Spell.CHILL_TOUCH]: EffectStyle.NECROTIC,
  [Spell.STARRY_WISP]: EffectStyle.STARLIGHT,
  [Spell.POISON_SPRAY]: EffectStyle.POISON,
  [Spell.ACID_SPLASH]: EffectStyle.ACID,
  [Spell.MAGIC_MISSILE]: EffectStyle.ARCANE,
  [Spell.THUNDERWAVE]: EffectStyle.THUNDER,
  [Spell.CURE_WOUNDS]: EffectStyle.HEALING,
  [Spell.HUNTERS_MARK]: EffectStyle.MARK,
  [Spell.ENSNARING_STRIKE]: EffectStyle.VINES,
});

const DAMAGE_STYLES = Object.freeze({
  [DamageType.FIRE]: EffectStyle.FIRE,
  [DamageType.COLD]: EffectStyle.FROST,
  [DamageType.LIGHTNING]: EffectStyle.LIGHTNING,
  [DamageType.ACID]: EffectStyle.ACID,
  [DamageType.POISON]: EffectStyle.POISON,
  [DamageType.NECROTIC]: EffectStyle.NECROTIC,
});

export function styleOfDamage(damageType) {
  return DAMAGE_STYLES[damageType] ?? null;
}

export function styleOfSpell(spellId) {
  return SPELL_STYLES[spellId] ?? null;
}
