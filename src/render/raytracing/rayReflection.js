import { PROBE_TUNING } from './probeShader.js';
import { RAY_FIGURES } from './rayFigures.js';

function surface(f0, strength, traced, glintPower, glintStrength) {
  return Object.freeze({ f0, strength, traced, glintPower, glintStrength });
}

export const REFLECTION_TUNING = Object.freeze({
  steps: 96,
  water: surface(0.02, 1, true, 900, 30),
  ice: surface(0.04, 1, true, 600, 20),
  snow: surface(0.02, 0.35, false, 40, 1.5),
});

const float = (value) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

function glossDefine(name, { f0, strength, traced, glintPower, glintStrength }) {
  return `#define ${name} ${float(f0)}, ${float(strength)}, ${traced}, ${float(glintPower)}, ${float(glintStrength)}`;
}

export const RAY_REFLECTION = `${RAY_FIGURES}
#define RT_REFLECTIONS
#define RT_REFLECT_STEPS ${REFLECTION_TUNING.steps}
${glossDefine('RT_WATER_GLOSS', REFLECTION_TUNING.water)}
${glossDefine('RT_ICE_GLOSS', REFLECTION_TUNING.ice)}
${glossDefine('RT_SNOW_GLOSS', REFLECTION_TUNING.snow)}
#define RT_REFLECT_SUN_SCALE ${float(PROBE_TUNING.sunScale)}
const vec3 RT_REFLECT_FIRE = vec3( ${PROBE_TUNING.fire.map((value) => value.toFixed(2)).join(', ')} );
uniform vec3 rtReflectZenith;
uniform vec3 rtReflectHorizon;

vec3 rtReflectSky( vec3 direction ) {
  return mix( rtReflectHorizon, rtReflectZenith, clamp( direction.y, 0.0, 1.0 ) );
}

vec3 rtReflectFaceNormal( int axis, ivec3 stepDir ) {
  if ( axis == 0 ) return vec3( - float( stepDir.x ), 0.0, 0.0 );
  if ( axis == 1 ) return vec3( 0.0, - float( stepDir.y ), 0.0 );
  return vec3( 0.0, 0.0, - float( stepDir.z ) );
}

vec4 rtReflectLight( ivec3 cell ) {
  ivec3 local = cell - ivec3( floor( rtProbeMin ) );
  bool inside = all( greaterThanEqual( local, ivec3( 0 ) ) ) && all( lessThan( local, ivec3( RT_PROBES ) ) );
  if ( ! inside ) return vec4( rtAmbient, 1.0 );
  vec4 probe = texelFetch( rtProbes, rtAtlasTexel( rtProbeSlot( cell ) ), 0 );
  return vec4( probe.rgb, fract( probe.a ) / RT_REFLECT_SUN_SCALE );
}

vec3 rtShadeReflected( vec4 voxel, ivec3 before, vec3 normal ) {
  float lambert = max( dot( normal, rtSunDirection ), 0.0 );
  vec4 light = rtReflectLight( before );
  vec3 color = voxel.rgb * ( rtSunColor * ( lambert * light.a * RECIPROCAL_PI ) + light.rgb );
  if ( rtClassOf( voxel ) == RT_EMISSIVE ) color += RT_REFLECT_FIRE;
  return color;
}

vec3 rtShadeFigure( RtFigureHit figure, vec3 origin, vec3 direction ) {
  vec3 point = origin + direction * figure.t + figure.normal * 0.05;
  float lambert = max( dot( figure.normal, rtSunDirection ), 0.0 );
  vec4 light = rtReflectLight( ivec3( floor( point ) ) );
  vec3 lit = rtSunColor * ( lambert * light.a * RECIPROCAL_PI ) + light.rgb;
  return figure.albedo * ( lit + vec3( figure.glow ) );
}

float rtCellExit( RtWalker walker ) {
  return min( walker.side.x, min( walker.side.y, walker.side.z ) );
}

vec3 rtReflectOpen( RtFigureHit figure, vec3 origin, vec3 direction ) {
  return figure.t < RT_FIGURE_MISS ? rtShadeFigure( figure, origin, direction ) : rtReflectSky( direction );
}

vec3 rtTraceReflection( vec3 origin, vec3 direction ) {
  RtFigureHit figure = rtTraceFigures( origin, direction );
  RtWalker walker = rtStart( origin, direction );
  for ( int i = 0; i < RT_REFLECT_STEPS; i ++ ) {
    if ( figure.t < rtCellExit( walker ) ) return rtShadeFigure( figure, origin, direction );
    ivec3 before = walker.cell;
    int axis = rtAdvance( walker );
    if ( walker.cell.y < 0 ) return vec3( 0.0 );
    if ( ! rtInside( walker.cell ) ) return rtReflectOpen( figure, origin, direction );
    vec4 voxel = rtFetch( walker.cell );
    int kind = rtClassOf( voxel );
    if ( kind == RT_EMPTY || kind == RT_WATER ) continue;
    return rtShadeReflected( voxel, before, rtReflectFaceNormal( axis, walker.stepDir ) );
  }
  return rtReflectOpen( figure, origin, direction );
}

vec4 rtReflect( vec3 origin, vec3 normal, float sunLit, float f0, float strength, bool traced, float glintPower, float glintStrength ) {
  vec3 view = normalize( vRtWorldPosition - cameraPosition );
  vec3 mirror = reflect( view, normal );
  float facing = clamp( dot( - view, normal ), 0.0, 1.0 );
  float fresnel = f0 + ( 1.0 - f0 ) * pow( 1.0 - facing, 5.0 );
  vec3 color = traced ? rtTraceReflection( origin, mirror ) : rtReflectSky( mirror );
  color += rtSunColor * ( sunLit * glintStrength * pow( max( dot( mirror, rtSunDirection ), 0.0 ), glintPower ) );
  return vec4( color, fresnel * strength );
}
`;

export const WATER_REFLECTION_TERM = `
if ( rtNormal.y > 0.5 ) {
  vec3 rtWaterNormal = rtWaveNormal( vRtWorldPosition );
  vec4 rtMirrored = rtReflect( rtOrigin, rtWaterNormal, rtLit, RT_WATER_GLOSS );
  outgoingLight = mix( outgoingLight, rtMirrored.rgb, rtMirrored.a );
  diffuseColor.a = mix( diffuseColor.a, 1.0, rtMirrored.a );
}
#include <opaque_fragment>`;

export const TERRAIN_REFLECTION_TERM = `
ivec3 rtSurfaceCell = ivec3( floor( vRtWorldPosition - rtNormal * 0.5 ) );
int rtGloss = rtInside( rtSurfaceCell ) ? rtGlossOf( rtFetch( rtSurfaceCell ) ) : RT_GLOSS_MATTE;
if ( rtGloss == RT_GLOSS_ICE ) {
  vec4 rtMirrored = rtReflect( rtOrigin, rtNormal, rtLit, RT_ICE_GLOSS );
  outgoingLight = mix( outgoingLight, rtMirrored.rgb, rtMirrored.a );
} else if ( rtGloss == RT_GLOSS_SNOW && rtNormal.y > 0.5 ) {
  vec4 rtMirrored = rtReflect( rtOrigin, rtNormal, rtLit, RT_SNOW_GLOSS );
  outgoingLight = mix( outgoingLight, rtMirrored.rgb, rtMirrored.a );
}
#include <opaque_fragment>`;
