import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skyLight, skyReflection } from '../src/lighting/skyLight.js';
import { RayVariant, applyRayLighting } from '../src/render/raytracing/rayMaterials.js';
import { RAY_REFLECTION, REFLECTION_TUNING } from '../src/render/raytracing/rayReflection.js';
import { MAX_REFLECTED_FIGURES } from '../src/lighting/reflectedFigures.js';

const DAY = Object.freeze({ zenith: 0x3d7bd9, horizon: 0xa9d3f5, ambient: 0.75, hemisphere: 0.85 });
const NIGHT = Object.freeze({ zenith: 0x0b1020, horizon: 0x1c2440, ambient: 0.2, hemisphere: 0.28 });

const FRAGMENT = [
  '#include <common>',
  'void main() {',
  '#include <map_fragment>',
  '#include <lights_fragment_begin>',
  '#include <lights_fragment_maps>',
  '#include <lights_fragment_end>',
  'vec3 outgoingLight = vec3( 0.0 );',
  '#include <opaque_fragment>',
  '}',
].join('\n');
const VERTEX = '#include <common>\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\n}';

function lambert() {
  return {
    isMeshLambertMaterial: true,
    needsUpdate: false,
    onBeforeCompile() {},
    customProgramCacheKey: () => 'lambert',
  };
}

function compile(variant) {
  const material = lambert();
  applyRayLighting(material, {}, variant);
  const shader = { uniforms: {}, vertexShader: VERTEX, fragmentShader: FRAGMENT };
  material.onBeforeCompile(shader, null);
  return { material, shader };
}

test('o céu refletido usa as cores reais do céu em linear, sem o amaciamento da luz ambiente', () => {
  const reflected = skyReflection(DAY);
  const softened = skyLight(DAY);
  assert.ok(reflected.zenith[2] > reflected.zenith[0] * 5, 'o zênite refletido continua azul');
  assert.ok(softened.zenith[2] < softened.zenith[0] * 5, 'a luz ambiente é mais neutra');
  assert.ok(reflected.horizon[2] > reflected.zenith[2], 'o horizonte é mais claro que o zênite');
  assert.ok(reflected.horizon.every((value) => value > 0 && value <= 1));
});

test('à noite o céu refletido escurece junto com o céu', () => {
  const day = skyReflection(DAY);
  const night = skyReflection(NIGHT);
  [0, 1, 2].forEach((channel) => assert.ok(night.horizon[channel] < day.horizon[channel] / 4));
});

const beforeOutput = (fragment, call) => {
  const at = fragment.indexOf(call);
  return at > 0 && at < fragment.indexOf('#include <opaque_fragment>');
};

test('a água ganha reflexo traçado nos voxels, misturado por Fresnel antes da cor final', () => {
  const { material, shader } = compile(RayVariant.WATER);
  const { fragmentShader } = shader;
  assert.match(fragmentShader, /#define RT_REFLECTIONS/);
  assert.match(fragmentShader, new RegExp(`#define RT_REFLECT_STEPS ${REFLECTION_TUNING.steps}\\b`));
  assert.match(fragmentShader, /vec3 rtTraceReflection\(/);
  assert.match(fragmentShader, /fresnel/);
  assert.ok(beforeOutput(fragmentShader, 'rtReflect( rtOrigin, rtWaterNormal, rtLit, RT_WATER_GLOSS )'), 'o raio parte da água ondulada, antes de escrever a cor');
  assert.match(fragmentShader, /diffuseColor\.a = mix\(/, 'de lado, a água fica menos transparente');
  assert.match(material.customProgramCacheKey(), /ray-water/);
});

test('no terreno, só gelo e neve refletem: o gelo traça o reflexo, a neve reflete o céu de leve', () => {
  const { material, shader } = compile(RayVariant.TERRAIN);
  const { fragmentShader } = shader;
  assert.match(fragmentShader, /rtGlossOf\(/);
  assert.ok(beforeOutput(fragmentShader, 'rtNormal, rtLit, RT_ICE_GLOSS )'), 'gelo');
  assert.ok(beforeOutput(fragmentShader, 'rtNormal, rtLit, RT_SNOW_GLOSS )'), 'neve');
  assert.doesNotMatch(fragmentShader.slice(fragmentShader.indexOf('void main')), /diffuseColor\.a = mix/, 'o terreno continua opaco');
  assert.match(material.customProgramCacheKey(), /ray-terrain/);
});

test('móveis e figuras continuam sem reflexo', () => {
  const { shader } = compile(RayVariant.SURFACE);
  assert.doesNotMatch(shader.fragmentShader, /RT_REFLECTIONS|rtTraceReflection/);
});

test('cada superfície tem seu brilho: água e gelo espelham, a neve só um pouco e sem nitidez', () => {
  const { steps, water, ice, snow } = REFLECTION_TUNING;
  assert.ok(steps >= 48 && steps <= 128);
  assert.ok(water.f0 > 0.01 && water.f0 < 0.05, 'água reflete ~2% de frente');
  assert.ok(ice.traced && water.traced && !snow.traced);
  assert.ok(snow.strength < 0.5 && ice.strength === 1);
  assert.ok(snow.glintPower < ice.glintPower / 5, 'o brilho do sol na neve é espalhado');
});

test('o raio refletido também acerta jogador e moradores, parte por parte, antes do primeiro voxel no caminho', () => {
  assert.match(RAY_REFLECTION, new RegExp(`#define RT_MAX_FIGURES ${MAX_REFLECTED_FIGURES}\\b`));
  assert.match(RAY_REFLECTION, /uniform highp sampler2D rtFigureTable;/);
  const trace = RAY_REFLECTION.slice(RAY_REFLECTION.indexOf('vec3 rtTraceReflection('));
  assert.match(trace, /rtTraceFigures\( origin, direction \)/);
  assert.match(trace, /figure\.t < rtCellExit\( walker \)/, 'a figura só vence se estiver antes do bloco atingido');
  const { shader } = compile(RayVariant.WATER);
  assert.match(shader.fragmentShader, /RtFigureHit rtTraceFigures\(/);
});

test('a superfície da água balança no vértice e ondula no reflexo; o gelo fica parado', () => {
  const { material, shader } = compile(RayVariant.WATER);
  const vertex = shader.vertexShader;
  assert.match(vertex, /uniform float rtWaterPhase;/);
  const wave = vertex.indexOf('transformed.y += rtSwellHeight(');
  assert.ok(wave > vertex.indexOf('#include <begin_vertex>') && wave < vertex.indexOf('#include <project_vertex>'), 'onda antes de projetar');
  assert.match(vertex, /#define RT_WATER_SURFACE 0\.875/, 'só os vértices da superfície se movem');
  const fragment = shader.fragmentShader;
  assert.match(fragment, /vec3 rtWaterNormal = /);
  assert.ok(fragment.indexOf('diffuseColor.rgb *= 1.0 + rtWaterShimmer(') > fragment.indexOf('#include <map_fragment>'), 'brilho corre sobre a textura');
  assert.match(material.customProgramCacheKey(), /ray-water/);
  const terrain = compile(RayVariant.TERRAIN).shader;
  assert.doesNotMatch(terrain.vertexShader + terrain.fragmentShader, /rtWaterPhase|rtSwellHeight/);
});
