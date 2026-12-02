import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EffectDirector, VisualKind } from '../src/effects/effectDirector.js';
import { EFFECT_STYLES, EffectStyle, styleOfSpell } from '../src/effects/effectStyles.js';
import { burstParticles, coneParticle, trailParticle, waveParticle } from '../src/effects/emitters.js';
import { SPELLS, Spell } from '../src/magic/spells.js';
import { createRandom } from '../src/core/random.js';

const AT = Object.freeze({ x: 1, y: 2, z: 3 });

test('cada magia tem o seu estilo visual: fogo, gelo, raio e os demais', () => {
  assert.equal(styleOfSpell(Spell.FIRE_BOLT), EffectStyle.FIRE);
  assert.equal(styleOfSpell(Spell.BURNING_HANDS), EffectStyle.FIRE);
  assert.equal(styleOfSpell(Spell.RAY_OF_FROST), EffectStyle.FROST);
  assert.equal(styleOfSpell(Spell.SHOCKING_GRASP), EffectStyle.LIGHTNING);
  Object.keys(SPELLS).forEach((id) => assert.ok(EFFECT_STYLES[styleOfSpell(id)], id));
  assert.equal(styleOfSpell('espada'), null);
});

test('o fogo sobe e a neve do gelo cai devagar, como uma nevasca', () => {
  const random = createRandom(7);
  const ember = trailParticle(EffectStyle.FIRE, AT, random);
  assert.equal(ember.gravity, 0);
  assert.ok(EFFECT_STYLES[EffectStyle.FIRE].trail.rise > 0);
  const flake = trailParticle(EffectStyle.FROST, AT, random);
  assert.ok(flake.gravity > 0 && flake.gravity < 2);
  assert.ok(flake.life > 0.8, 'os flocos ficam no ar');
  assert.ok(EFFECT_STYLES[EffectStyle.FROST].trail.rate > EFFECT_STYLES[EffectStyle.FIRE].trail.rate);
});

test('a explosão espalha a quantidade do estilo, e a esfera cresce com o raio', () => {
  const random = createRandom(3);
  assert.equal(burstParticles(EffectStyle.FIRE, AT, random).length, EFFECT_STYLES[EffectStyle.FIRE].burst.count);
  assert.equal(burstParticles(EffectStyle.ACID, AT, random, 2).length, EFFECT_STYLES[EffectStyle.ACID].burst.count * 2);
});

test('o cone avança na direção da mira e a onda varre o cubo para a frente', () => {
  const random = createRandom(11);
  const flame = coneParticle(EffectStyle.FIRE, AT, { x: 1, y: 0, z: 0 }, 4.5, random);
  assert.ok(flame.velocity.x > 0);
  assert.ok(Math.abs(flame.velocity.x * flame.life - 4.5) < 4.5 * 0.5);
  const wave = waveParticle(EffectStyle.THUNDER, AT, { x: 0, y: 0, z: -1 }, 4.5, random);
  assert.ok(wave.velocity.z < 0 && wave.velocity.x === 0);
});

test('o diretor cria explosões, correntes por tempo, raios que piscam e rastros dos projéteis', () => {
  const director = new EffectDirector({ random: createRandom(5) });
  director.emit({ kind: VisualKind.IMPACT, spell: Spell.FIRE_BOLT, at: AT });
  assert.equal(director.particles.list.length, EFFECT_STYLES[EffectStyle.FIRE].burst.count);
  director.emit({ kind: VisualKind.CONE, spell: Spell.BURNING_HANDS, origin: AT, direction: { x: 1, y: 0, z: 0 }, size: 4.5 });
  director.update(0.1);
  assert.ok(director.particles.list.length > 70);
  director.update(1);
  assert.equal(director.streams.length, 0);
  director.emit({ kind: VisualKind.LIGHTNING, spell: Spell.SHOCKING_GRASP, from: AT, to: { x: 2, y: 2, z: 3 } });
  const first = director.bolts[0].points;
  assert.ok(director.particles.list.length >= 50 + 45, 'o raio brilha ao longo do caminho');
  director.update(0.06);
  assert.notDeepEqual(director.bolts[0].points, first, 'o raio muda de forma');
  director.update(0.5);
  assert.equal(director.bolts.length, 0);
  const before = director.particles.list.length;
  director.trail([{ id: 1, position: AT, payload: { spell: SPELLS[Spell.RAY_OF_FROST] } }, { id: 2, position: AT, payload: {} }], 0.1);
  assert.equal(director.particles.list.length - before, 16);
});
