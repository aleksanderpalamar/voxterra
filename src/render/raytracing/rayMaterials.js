import { RAY_CASTERS, RAY_CONSTANTS, RAY_PROBE_ATLAS, RAY_PROBE_SAMPLING, RAY_VOXELS } from './rayShaderChunks.js';
import { RAY_REFLECTION, TERRAIN_REFLECTION_TERM, WATER_REFLECTION_TERM } from './rayReflection.js';
import { RAY_WATER, WATER_SHIMMER, WATER_SWELL } from './rayWater.js';

export const RayVariant = Object.freeze({
  SURFACE: 'surface',
  TERRAIN: 'terrain',
  WATER: 'water',
});

const VERTEX_DECLARATIONS = 'varying vec3 vRtWorldPosition;\nvarying vec3 vRtWorldNormal;';
const VERTEX_ASSIGNMENT = `
vec4 rtWorldPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  rtWorldPosition = instanceMatrix * rtWorldPosition;
#endif
vRtWorldPosition = ( modelMatrix * rtWorldPosition ).xyz;
vRtWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );`;

const CASTER_TERM = `
#ifdef RT_CASTERS
  rtLit *= rtLambert > 0.0 ? rtCasterVisibility( rtOrigin, rtSunDirection ) : 1.0;
#endif`;

const SHADING = `
vec3 rtNormal = normalize( vRtWorldNormal ) * faceDirection;
vec3 rtOrigin = vRtWorldPosition + rtNormal * RT_SURFACE_OFFSET;
float rtLambert = max( dot( rtNormal, rtSunDirection ), 0.0 );
float rtLit = rtLambert > 0.0 ? rtSunVisibility( rtOrigin, rtSunDirection, RT_SHADOW_STEPS ) : 0.0;
${CASTER_TERM}
reflectedLight.directDiffuse += rtSunColor * ( rtLambert * rtLit ) * BRDF_Lambert( material.diffuseColor );
reflectedLight.indirectDiffuse += rtIndirect( vRtWorldPosition, rtNormal ) * material.diffuseColor;`;

const VARIANT_DEFINES = Object.freeze({
  [RayVariant.SURFACE]: '',
  [RayVariant.TERRAIN]: '#define RT_CASTERS\n',
  [RayVariant.WATER]: '#define RT_CASTERS\n',
});

const VARIANT_CHUNKS = Object.freeze({
  [RayVariant.SURFACE]: '',
  [RayVariant.TERRAIN]: RAY_REFLECTION,
  [RayVariant.WATER]: `${RAY_WATER}${RAY_REFLECTION}`,
});

const VARIANT_PATCHES = Object.freeze({
  [RayVariant.SURFACE]: [],
  [RayVariant.TERRAIN]: [],
  [RayVariant.WATER]: [
    { stage: 'vertexShader', chunk: 'common', code: `#include <common>\n${RAY_WATER}` },
    { stage: 'vertexShader', chunk: 'begin_vertex', code: WATER_SWELL },
    { stage: 'fragmentShader', chunk: 'map_fragment', code: WATER_SHIMMER },
  ],
});

function applyVariantPatches(shader, variant) {
  VARIANT_PATCHES[variant].forEach(({ stage, chunk, code }) => {
    shader[stage] = replaceInclude(shader[stage], chunk, code);
  });
}

const REFLECTION_TERMS = Object.freeze({
  [RayVariant.TERRAIN]: TERRAIN_REFLECTION_TERM,
  [RayVariant.WATER]: WATER_REFLECTION_TERM,
});

function finishFragment(fragment, variant) {
  const term = REFLECTION_TERMS[variant];
  return term === undefined ? fragment : replaceInclude(fragment, 'opaque_fragment', term);
}

const patched = new WeakSet();

function replaceInclude(source, chunk, code) {
  const marker = `#include <${chunk}>`;
  if (!source.includes(marker)) throw new Error(`Ponto de injeção ${marker} ausente no shader.`);
  return source.replace(marker, code);
}

function patchShader(shader, uniforms, variant) {
  Object.assign(shader.uniforms, uniforms);
  const vertex = replaceInclude(shader.vertexShader, 'common', `#include <common>\n${VERTEX_DECLARATIONS}`);
  shader.vertexShader = replaceInclude(vertex, 'project_vertex', `#include <project_vertex>\n${VERTEX_ASSIGNMENT}`);
  const declarations = `#include <common>\n${VARIANT_DEFINES[variant]}${RAY_CONSTANTS}${VERTEX_DECLARATIONS}${RAY_VOXELS}${RAY_CASTERS}${RAY_PROBE_ATLAS}${RAY_PROBE_SAMPLING}${VARIANT_CHUNKS[variant]}`;
  const fragment = replaceInclude(shader.fragmentShader, 'common', declarations);
  const shaded = replaceInclude(fragment, 'lights_fragment_begin', SHADING);
  const lit = replaceInclude(replaceInclude(shaded, 'lights_fragment_maps', ''), 'lights_fragment_end', '');
  shader.fragmentShader = finishFragment(lit, variant);
  applyVariantPatches(shader, variant);
}

export function applyRayLighting(material, uniforms, variant) {
  if (!material.isMeshLambertMaterial || patched.has(material)) return;
  const previous = material.onBeforeCompile;
  const previousKey = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer);
    patchShader(shader, uniforms, variant);
  };
  material.customProgramCacheKey = () => `${previousKey}|ray-${variant}`;
  material.needsUpdate = true;
  patched.add(material);
}

export function adoptScene(scene, uniforms) {
  scene.traverse((object) => {
    if (!object.isMesh) return;
    [object.material].flat().forEach((material) => applyRayLighting(material, uniforms, RayVariant.SURFACE));
  });
}
